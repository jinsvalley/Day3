import { randomBytes, randomUUID } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireCsrf } from '../middleware/auth.js'
import { installSkillInSimulator, runSkillInSimulator, setSimulatedSkillActive } from '../services/robotSimulator.js'

const checkoutSchema = z.object({
  idempotencyKey: z.string().uuid(),
  items: z.array(z.object({
    modelId: z.string().min(1).max(80),
    quantity: z.number().int().min(1).max(10),
  }).strict()).min(1).max(15),
}).strict()

const nicknameSchema = z.object({
  nickname: z.string().trim().min(1).max(24),
}).strict()

const activationSchema = z.object({ active: z.boolean() }).strict()

const skillSettingsSchema = z.object({
  greeting: z.string().trim().min(1).max(80).optional(),
  greetingTime: z.enum(['morning', 'afternoon', 'evening']).optional(),
  blinkInterval: z.number().int().min(1).max(60).optional(),
  ledColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  dancePattern: z.enum(['groove', 'bounce', 'wave']).optional(),
  soundEffect: z.enum(['chime', 'soft-bell', 'none']).optional(),
}).strict().refine((value) => Object.keys(value).length > 0)

class RouteError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

function invalidBody(response, error) {
  return response.status(422).json({
    error: '입력 내용을 확인해 주세요.',
    details: error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
  })
}

function getOwnedRobot(db, userId, robotId) {
  return db.prepare(`
    SELECT
      ur.id, ur.user_id, ur.model_id, ur.nickname, ur.serial_number,
      ur.firmware_version, ur.connection_status, ur.created_at,
      rm.name AS model_name, rm.sku, rm.tier, rm.price_krw,
      rm.capabilities_json, rp.name AS product_name, rp.category, rp.id AS product_id,
      oi.order_id
    FROM user_robots ur
    JOIN robot_models rm ON rm.id = ur.model_id
    JOIN robot_products rp ON rp.id = rm.product_id
    JOIN order_items oi ON oi.id = ur.source_order_item_id
    WHERE ur.user_id = ? AND ur.id = ?
  `).get(userId, robotId)
}

function mapRobot(row, installedSkills = []) {
  return {
    id: row.id,
    name: row.nickname,
    productId: row.product_id,
    productName: row.product_name,
    modelId: row.model_id,
    model: `${row.model_name} · ${row.sku}`,
    sku: row.sku,
    category: row.category,
    tier: row.tier === 'premium' ? 'Premium' : 'Basic',
    priceKrw: row.price_krw,
    serial: row.serial_number,
    firmware: row.firmware_version,
    status: row.connection_status,
    installedCount: installedSkills.length,
    installed: installedSkills.map((skill) => skill.id),
    installedSkills,
    boughtAt: row.created_at,
    purchaseOrderId: row.order_id,
    capabilities: JSON.parse(row.capabilities_json),
  }
}

function getOrderForUser(db, userId, orderId) {
  const order = db.prepare(`
    SELECT id, status, payment_method, total_krw, created_at
    FROM orders
    WHERE id = ? AND user_id = ?
  `).get(orderId, userId)
  if (!order) return null

  const items = db.prepare(`
    SELECT
      oi.id, oi.item_type, oi.quantity, oi.unit_price_krw,
      rm.id AS model_id, rm.name AS model_name, rm.sku, rm.tier,
      rp.name AS product_name, rp.category,
      s.id AS skill_id, s.name AS skill_name, s.version AS skill_version
    FROM order_items oi
    LEFT JOIN robot_models rm ON rm.id = oi.robot_model_id
    LEFT JOIN robot_products rp ON rp.id = rm.product_id
    LEFT JOIN skills s ON s.id = oi.skill_id
    WHERE oi.order_id = ?
    ORDER BY oi.rowid
  `).all(order.id)

  return {
    id: order.id,
    status: order.status,
    paymentMethod: order.payment_method,
    totalKrw: order.total_krw,
    createdAt: order.created_at,
    items: items.map((item) => ({
      id: item.id,
      type: item.item_type,
      name: item.item_type === 'robot' ? item.product_name : item.skill_name,
      model: item.model_name,
      sku: item.sku,
      tier: item.tier,
      category: item.category,
      skillId: item.skill_id,
      skillVersion: item.skill_version,
      quantity: item.quantity,
      unitPriceKrw: item.unit_price_krw,
      lineTotalKrw: item.unit_price_krw * item.quantity,
      robots: item.item_type === 'robot'
        ? db.prepare(`
          SELECT id, nickname, serial_number
          FROM user_robots
          WHERE user_id = ? AND source_order_item_id = ?
          ORDER BY rowid
        `).all(userId, item.id)
        : [],
    })),
  }
}

function getRobotSkills(db, userId, robotId) {
  const robot = getOwnedRobot(db, userId, robotId)
  if (!robot) return null

  const rows = db.prepare(`
    SELECT
      s.id, s.slug, s.name, s.category, s.version, s.price_krw,
      s.description, s.requirement, s.required_capabilities_json,
      c.is_compatible, c.unsupported_reason,
      e.id AS entitlement_id, e.entitlement_type, e.status AS entitlement_status,
      rs.id AS robot_skill_id, rs.installation_status, rs.is_active, rs.installed_at,
      settings.settings_json
    FROM skills s
    JOIN skill_compatibility c ON c.skill_id = s.id AND c.model_id = ?
    LEFT JOIN skill_entitlements e
      ON e.skill_id = s.id AND e.robot_id = ? AND e.user_id = ?
    LEFT JOIN robot_skills rs
      ON rs.skill_id = s.id AND rs.robot_id = ? AND rs.user_id = ?
    LEFT JOIN robot_skill_settings settings ON settings.robot_skill_id = rs.id
    WHERE s.is_released = 1
    ORDER BY s.category, s.name
  `).all(robot.model_id, robotId, userId, robotId, userId)

  return rows.map((row) => {
    let status = 'available'
    if (!row.is_compatible) status = 'unavailable'
    else if (row.entitlement_status === 'revoked') status = 'revoked'
    else if (!row.entitlement_id) status = 'available'
    else if (!row.robot_skill_id) status = 'purchased'
    else if (row.installation_status === 'pending-installation') status = 'pending-installation'
    else if (row.installation_status === 'failed') status = 'failed'
    else if (row.installation_status === 'installed') status = row.is_active ? 'active' : 'disabled'
    else status = 'purchased'

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      version: row.version,
      priceKrw: row.price_krw,
      description: row.description,
      requirement: row.requirement,
      compatible: Boolean(row.is_compatible),
      unsupportedReason: row.unsupported_reason,
      requiredCapabilities: JSON.parse(row.required_capabilities_json),
      entitlementType: row.entitlement_type,
      entitlementId: row.entitlement_id,
      installationStatus: row.installation_status,
      isActive: Boolean(row.is_active),
      status,
      settings: row.settings_json ? JSON.parse(row.settings_json) : {},
      installedAt: row.installed_at,
    }
  })
}

export function createCommerceRouter({ db }) {
  const router = Router()
  const requireUser = requireAuth(db)

  router.get('/robots', (request, response) => {
    const filters = []
    const values = []
    const { category, tier, search } = request.query

    if (typeof category === 'string') {
      if (!['companion-dog', 'quadruped'].includes(category)) {
        return response.status(422).json({ error: '올바른 로봇 분류를 선택해 주세요.' })
      }
      filters.push('rp.category = ?')
      values.push(category)
    }
    if (typeof tier === 'string') {
      if (!['basic', 'premium'].includes(tier)) {
        return response.status(422).json({ error: '올바른 모델 등급을 선택해 주세요.' })
      }
      filters.push('rm.tier = ?')
      values.push(tier)
    }
    if (typeof search === 'string' && search.trim()) {
      if (search.length > 80) return response.status(422).json({ error: '검색어가 너무 깁니다.' })
      filters.push('(rm.name LIKE ? OR rm.sku LIKE ? OR rp.name LIKE ?)')
      const term = `%${search.trim()}%`
      values.push(term, term, term)
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : ''
    const rows = db.prepare(`
      SELECT rm.id, rm.name, rm.sku, rm.tier, rm.price_krw, rm.stock,
        rm.firmware_version, rm.capabilities_json, rp.id AS product_id,
        rp.name AS product_name, rp.category
      FROM robot_models rm
      JOIN robot_products rp ON rp.id = rm.product_id
      ${where} ${where ? 'AND' : 'WHERE'} rm.is_published = 1 AND rp.is_published = 1
      ORDER BY rp.name, rm.tier
    `).all(...values)

    response.json({
      robots: rows.map((row) => ({
        id: row.id,
        productId: row.product_id,
        productName: row.product_name,
        name: row.name,
        sku: row.sku,
        tier: row.tier === 'premium' ? 'Premium' : 'Basic',
        priceKrw: row.price_krw,
        stock: row.stock,
        firmware: row.firmware_version,
        category: row.category,
        capabilities: JSON.parse(row.capabilities_json),
      })),
    })
  })

  router.get('/skills', (request, response) => {
    const rows = db.prepare(`
      SELECT id, slug, name, category, version, price_krw, description,
        requirement, required_capabilities_json
      FROM skills
      WHERE is_released = 1
      ORDER BY category, name
    `).all()

    response.json({
      skills: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        category: row.category,
        version: row.version,
        priceKrw: row.price_krw,
        description: row.description,
        requirement: row.requirement,
        requiredCapabilities: JSON.parse(row.required_capabilities_json),
      })),
    })
  })

  router.post('/orders/mock-checkout', requireCsrf, requireUser, (request, response) => {
    const parsed = checkoutSchema.safeParse(request.body)
    if (!parsed.success) return invalidBody(response, parsed.error)

    const { items, idempotencyKey } = parsed.data
    if (new Set(items.map((item) => item.modelId)).size !== items.length) {
      return response.status(422).json({ error: '장바구니의 같은 모델을 하나로 합쳐 주세요.' })
    }

    const createOrder = db.transaction(() => {
      const previous = db.prepare(`
        SELECT id FROM orders WHERE user_id = ? AND idempotency_key = ?
      `).get(request.user.id, idempotencyKey)
      if (previous) return previous.id

      const resolvedItems = items.map((item) => {
        const model = db.prepare(`
          SELECT rm.id, rm.name, rm.tier, rm.price_krw, rm.stock,
            rm.firmware_version, rp.category
          FROM robot_models rm
          JOIN robot_products rp ON rp.id = rm.product_id
          WHERE rm.id = ? AND rm.is_published = 1 AND rp.is_published = 1
        `).get(item.modelId)

        if (!model) throw new RouteError(404, '판매 중인 로봇 모델을 찾을 수 없습니다.')
        if (item.quantity > model.stock) {
          throw new RouteError(409, `${model.name}의 데모 재고가 부족합니다.`)
        }
        return { ...item, model }
      })

      const totalKrw = resolvedItems.reduce(
        (total, item) => total + item.model.price_krw * item.quantity,
        0,
      )
      if (!Number.isSafeInteger(totalKrw)) {
        throw new RouteError(422, '주문 금액을 계산할 수 없습니다.')
      }

      const orderId = randomUUID()
      const createdAt = new Date().toISOString()
      db.prepare(`
        INSERT INTO orders (id, user_id, status, payment_method, total_krw, idempotency_key, created_at)
        VALUES (?, ?, 'mock-paid', 'mock', ?, ?, ?)
      `).run(orderId, request.user.id, totalKrw, idempotencyKey, createdAt)

      const insertItem = db.prepare(`
        INSERT INTO order_items (id, order_id, item_type, robot_model_id, skill_id, quantity, unit_price_krw)
        VALUES (?, ?, 'robot', ?, NULL, ?, ?)
      `)
      const decrementStock = db.prepare(`
        UPDATE robot_models SET stock = stock - ?
        WHERE id = ? AND stock >= ?
      `)
      const insertRobot = db.prepare(`
        INSERT INTO user_robots
          (id, user_id, model_id, source_order_item_id, nickname, serial_number,
           firmware_version, connection_status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'offline', ?)
      `)

      for (const item of resolvedItems) {
        const stockUpdate = decrementStock.run(item.quantity, item.model.id, item.quantity)
        if (stockUpdate.changes !== 1) {
          throw new RouteError(409, `${item.model.name}의 데모 재고가 부족합니다.`)
        }
        const orderItemId = randomUUID()
        insertItem.run(orderItemId, orderId, item.model.id, item.quantity, item.model.price_krw)
        for (let index = 0; index < item.quantity; index += 1) {
          insertRobot.run(
            randomUUID(),
            request.user.id,
            item.model.id,
            orderItemId,
            item.model.name,
            `RR-DEMO-${randomBytes(5).toString('hex').toUpperCase()}`,
            item.model.firmware_version,
            createdAt,
          )
        }
      }

      return orderId
    })

    const orderId = createOrder()
    const order = getOrderForUser(db, request.user.id, orderId)
    response.status(201).json({ order })
  })

  router.get('/orders', requireUser, (request, response) => {
    const orders = db.prepare(`
      SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 100
    `).all(request.user.id)

    response.json({
      orders: orders.map(({ id }) => getOrderForUser(db, request.user.id, id)),
    })
  })

  router.get('/me/robots', requireUser, (request, response) => {
    const rows = db.prepare(`
      SELECT
        ur.id, ur.user_id, ur.model_id, ur.nickname, ur.serial_number,
        ur.firmware_version, ur.connection_status, ur.created_at,
        rm.name AS model_name, rm.sku, rm.tier, rm.price_krw,
        rm.capabilities_json, rp.name AS product_name, rp.category,
        rp.id AS product_id, oi.order_id
      FROM user_robots ur
      JOIN robot_models rm ON rm.id = ur.model_id
      JOIN robot_products rp ON rp.id = rm.product_id
      JOIN order_items oi ON oi.id = ur.source_order_item_id
      WHERE ur.user_id = ?
      ORDER BY ur.created_at DESC
    `).all(request.user.id)

    const installedSkills = db.prepare(`
      SELECT s.id, s.name
      FROM robot_skills rs
      JOIN skills s ON s.id = rs.skill_id
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.installation_status = 'installed'
      ORDER BY s.name
    `)
    response.json({
      robots: rows.map((row) => mapRobot(
        row,
        installedSkills.all(request.user.id, row.id),
      )),
    })
  })

  router.get('/me/robots/:robotId', requireUser, (request, response) => {
    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const installedSkills = db.prepare(`
      SELECT s.id, s.name
      FROM robot_skills rs
      JOIN skills s ON s.id = rs.skill_id
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.installation_status = 'installed'
      ORDER BY s.name
    `).all(request.user.id, robot.id)

    response.json({ robot: mapRobot(robot, installedSkills) })
  })

  router.patch('/me/robots/:robotId', requireCsrf, requireUser, (request, response) => {
    const parsed = nicknameSchema.safeParse(request.body)
    if (!parsed.success) return invalidBody(response, parsed.error)

    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    db.prepare('UPDATE user_robots SET nickname = ? WHERE id = ? AND user_id = ?')
      .run(parsed.data.nickname, robot.id, request.user.id)

    const updated = getOwnedRobot(db, request.user.id, robot.id)
    const installedSkills = db.prepare(`
      SELECT s.id, s.name
      FROM robot_skills rs
      JOIN skills s ON s.id = rs.skill_id
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.installation_status = 'installed'
      ORDER BY s.name
    `).all(request.user.id, robot.id)
    response.json({ robot: mapRobot(updated, installedSkills) })
  })

  router.get('/me/robots/:robotId/skills', requireUser, (request, response) => {
    const robotSkills = getRobotSkills(db, request.user.id, request.params.robotId)
    if (!robotSkills) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })
    response.json({ skills: robotSkills })
  })

  router.post('/me/robots/:robotId/skills/:skillId/purchase', requireCsrf, requireUser, (request, response) => {
    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const skill = db.prepare(`
      SELECT id, name, price_krw, is_released
      FROM skills WHERE id = ?
    `).get(request.params.skillId)
    if (!skill || !skill.is_released) {
      return response.status(404).json({ error: '배포 중인 스킬을 찾을 수 없습니다.' })
    }

    const compatibility = db.prepare(`
      SELECT is_compatible, unsupported_reason
      FROM skill_compatibility
      WHERE model_id = ? AND skill_id = ?
    `).get(robot.model_id, skill.id)
    if (!compatibility?.is_compatible) {
      return response.status(409).json({
        error: compatibility?.unsupported_reason ?? '이 로봇 모델은 해당 스킬과 호환되지 않습니다.',
      })
    }

    const existing = db.prepare(`
      SELECT id, status FROM skill_entitlements
      WHERE user_id = ? AND robot_id = ? AND skill_id = ?
    `).get(request.user.id, robot.id, skill.id)
    if (existing) {
      return response.status(409).json({
        error: existing.status === 'active'
          ? '이 로봇은 이미 해당 스킬을 보유하고 있습니다.'
          : '취소된 스킬 권한은 다시 구매할 수 없습니다.',
      })
    }

    const createEntitlement = db.transaction(() => {
      const createdAt = new Date().toISOString()
      let orderItemId = null
      let orderId = null
      let entitlementType = 'free'

      if (skill.price_krw > 0) {
        orderId = randomUUID()
        orderItemId = randomUUID()
        entitlementType = 'mock-purchase'
        db.prepare(`
          INSERT INTO orders (id, user_id, status, payment_method, total_krw, idempotency_key, created_at)
          VALUES (?, ?, 'mock-paid', 'mock', ?, ?, ?)
        `).run(
          orderId,
          request.user.id,
          skill.price_krw,
          `skill:${randomUUID()}`,
          createdAt,
        )
        db.prepare(`
          INSERT INTO order_items (id, order_id, item_type, robot_model_id, skill_id, quantity, unit_price_krw)
          VALUES (?, ?, 'skill', NULL, ?, 1, ?)
        `).run(orderItemId, orderId, skill.id, skill.price_krw)
      }

      const entitlementId = randomUUID()
      db.prepare(`
        INSERT INTO skill_entitlements
          (id, user_id, robot_id, skill_id, order_item_id, entitlement_type, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'active', ?)
      `).run(
        entitlementId,
        request.user.id,
        robot.id,
        skill.id,
        orderItemId,
        entitlementType,
        createdAt,
      )
      db.prepare(`
        INSERT INTO robot_skills
          (id, user_id, robot_id, skill_id, entitlement_id, installation_status, is_active, updated_at)
        VALUES (?, ?, ?, ?, ?, 'purchased', 0, ?)
      `).run(randomUUID(), request.user.id, robot.id, skill.id, entitlementId, createdAt)

      return { entitlementId, orderId, entitlementType }
    })

    const result = createEntitlement()
    const skillsForRobot = getRobotSkills(db, request.user.id, robot.id)
    const purchasedSkill = skillsForRobot.find((item) => item.id === skill.id)
    response.status(201).json({
      skill: purchasedSkill,
      orderId: result.orderId,
      message: skill.price_krw > 0 ? '모의 구매가 완료되었습니다.' : '무료 스킬이 계정에 추가되었습니다.',
    })
  })

  router.post('/me/robots/:robotId/skills/:skillId/install', requireCsrf, requireUser, (request, response) => {
    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const result = installSkillInSimulator(db, {
      userId: request.user.id,
      robotId: robot.id,
      skillId: request.params.skillId,
    })
    if (!result) return response.status(403).json({ error: '먼저 이 로봇에 스킬을 추가해 주세요.' })

    const skill = getRobotSkills(db, request.user.id, robot.id)
      .find((item) => item.id === request.params.skillId)
    response.json({ skill, simulatorOnly: true })
  })

  router.patch('/me/robots/:robotId/skills/:skillId/activation', requireCsrf, requireUser, (request, response) => {
    const parsed = activationSchema.safeParse(request.body)
    if (!parsed.success) return invalidBody(response, parsed.error)

    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const result = setSimulatedSkillActive(db, {
      userId: request.user.id,
      robotId: robot.id,
      skillId: request.params.skillId,
      active: parsed.data.active,
    })
    if (result.error === 'entitlement') {
      return response.status(403).json({ error: '이 로봇은 해당 스킬을 보유하지 않습니다.' })
    }
    if (result.error === 'not-installed') {
      return response.status(409).json({ error: '설치가 완료된 스킬만 활성화할 수 있습니다.' })
    }

    const skill = getRobotSkills(db, request.user.id, robot.id)
      .find((item) => item.id === request.params.skillId)
    response.json({ skill, simulatorOnly: true })
  })

  router.post('/me/robots/:robotId/skills/:skillId/run', requireCsrf, requireUser, (request, response) => {
    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const result = runSkillInSimulator(db, {
      userId: request.user.id,
      robotId: robot.id,
      skillId: request.params.skillId,
    })
    if (result.error === 'entitlement') {
      return response.status(403).json({ error: '이 로봇은 해당 스킬을 보유하지 않습니다.' })
    }
    if (result.error === 'not-installed') {
      return response.status(409).json({ error: '설치 완료 후 기능을 실행할 수 있습니다.' })
    }
    if (result.error === 'not-active') {
      return response.status(409).json({ error: '기능을 활성화한 후 실행해 주세요.' })
    }

    response.json(result)
  })

  router.put('/me/robots/:robotId/skills/:skillId/settings', requireCsrf, requireUser, (request, response) => {
    const parsed = skillSettingsSchema.safeParse(request.body)
    if (!parsed.success) return invalidBody(response, parsed.error)

    const robot = getOwnedRobot(db, request.user.id, request.params.robotId)
    if (!robot) return response.status(404).json({ error: '보유 로봇을 찾을 수 없습니다.' })

    const robotSkill = db.prepare(`
      SELECT rs.id, rs.installation_status
      FROM robot_skills rs
      JOIN skill_entitlements e ON e.id = rs.entitlement_id AND e.status = 'active'
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.skill_id = ?
    `).get(request.user.id, robot.id, request.params.skillId)
    if (!robotSkill) return response.status(403).json({ error: '이 로봇은 해당 스킬을 보유하지 않습니다.' })
    if (robotSkill.installation_status !== 'installed') {
      return response.status(409).json({ error: '설치 완료 후 설정을 변경할 수 있습니다.' })
    }

    const updatedAt = new Date().toISOString()
    const settingsJson = JSON.stringify(parsed.data)
    const saveSettings = db.transaction(() => {
      db.prepare(`
        INSERT INTO robot_skill_settings (robot_skill_id, settings_json, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(robot_skill_id) DO UPDATE SET
          settings_json = excluded.settings_json, updated_at = excluded.updated_at
      `).run(robotSkill.id, settingsJson, updatedAt)
      db.prepare(`
        INSERT INTO device_commands
          (id, user_id, robot_id, skill_id, command_type, payload_json, status, simulator_only, created_at, completed_at)
        VALUES (?, ?, ?, ?, 'settings', ?, 'succeeded', 1, ?, ?)
      `).run(randomUUID(), request.user.id, robot.id, request.params.skillId, settingsJson, updatedAt, updatedAt)
    })
    saveSettings()

    const skill = getRobotSkills(db, request.user.id, robot.id)
      .find((item) => item.id === request.params.skillId)
    response.json({ skill, simulatorOnly: true })
  })

  return router
}
