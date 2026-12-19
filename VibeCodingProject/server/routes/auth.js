import argon2 from 'argon2'
import { randomBytes, randomUUID } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireCsrf, toSafeUser } from '../middleware/auth.js'

const signupSchema = z.object({
  displayName: z.string().trim().min(1).max(50),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
}).strict()

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
}).strict()

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(50),
}).strict()

const passwordHashOptions = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
}
const dummyPasswordHash = argon2.hash(randomBytes(32).toString('hex'), passwordHashOptions)

const sessionSave = (request) =>
  new Promise((resolve, reject) => {
    request.session.save((error) => (error ? reject(error) : resolve()))
  })

const sessionRegenerate = (request) =>
  new Promise((resolve, reject) => {
    request.session.regenerate((error) => (error ? reject(error) : resolve()))
  })

function validationError(response, error) {
  return response.status(422).json({
    error: '입력 내용을 확인해 주세요.',
    details: error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
  })
}

export function createAuthRouter({ db, authLimiter }) {
  const router = Router()
  const requireUser = requireAuth(db)

  router.get('/csrf', (request, response, next) => {
    if (!request.session.csrfToken) {
      request.session.csrfToken = randomBytes(32).toString('hex')
    }

    request.session.save((error) => {
      if (error) return next(error)
      response.json({ csrfToken: request.session.csrfToken })
    })
  })

  router.get('/me', (request, response) => {
    const user = request.session.userId
      ? db.prepare(`
        SELECT id, email, display_name, role, created_at
        FROM users
        WHERE id = ?
      `).get(request.session.userId)
      : null

    response.json({ user: user ? toSafeUser(user) : null })
  })

  router.post('/signup', authLimiter, requireCsrf, async (request, response) => {
    const parsed = signupSchema.safeParse(request.body)
    if (!parsed.success) return validationError(response, parsed.error)

    const email = parsed.data.email.toLowerCase()
    const userId = randomUUID()
    const createdAt = new Date().toISOString()
    const passwordHash = await argon2.hash(parsed.data.password, passwordHashOptions)

    try {
      db.prepare(`
        INSERT INTO users (id, email, display_name, password_hash, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'customer', ?, ?)
      `).run(userId, email, parsed.data.displayName, passwordHash, createdAt, createdAt)
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return response.status(409).json({ error: '이미 가입된 이메일입니다.' })
      }
      throw error
    }

    await sessionRegenerate(request)
    request.session.userId = userId
    request.session.csrfToken = randomBytes(32).toString('hex')
    await sessionSave(request)

    const user = db.prepare(`
      SELECT id, email, display_name, role, created_at
      FROM users
      WHERE id = ?
    `).get(userId)

    response.status(201).json({
      user: toSafeUser(user),
      csrfToken: request.session.csrfToken,
    })
  })

  router.post('/login', authLimiter, requireCsrf, async (request, response) => {
    const parsed = loginSchema.safeParse(request.body)
    if (!parsed.success) return validationError(response, parsed.error)

    const user = db.prepare(`
      SELECT id, email, display_name, role, password_hash, created_at
      FROM users
      WHERE email = ?
    `).get(parsed.data.email.toLowerCase())

    const passwordHash = user?.password_hash ?? await dummyPasswordHash
    const validPassword = await argon2.verify(passwordHash, parsed.data.password)

    if (!validPassword) {
      return response.status(401).json({ error: '이메일 또는 비밀번호를 확인해 주세요.' })
    }

    await sessionRegenerate(request)
    request.session.userId = user.id
    request.session.csrfToken = randomBytes(32).toString('hex')
    await sessionSave(request)

    response.json({
      user: toSafeUser(user),
      csrfToken: request.session.csrfToken,
    })
  })

  router.post('/logout', requireCsrf, (request, response, next) => {
    request.session.destroy((error) => {
      if (error) return next(error)
      response.clearCookie('robo_room.sid', {
        httpOnly: true,
        sameSite: 'lax',
        secure: request.secure,
      })
      response.status(204).end()
    })
  })

  router.patch('/me', requireCsrf, requireUser, (request, response) => {
    const parsed = profileSchema.safeParse(request.body)
    if (!parsed.success) return validationError(response, parsed.error)

    const updatedAt = new Date().toISOString()
    db.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?')
      .run(parsed.data.displayName, updatedAt, request.user.id)

    const user = db.prepare(`
      SELECT id, email, display_name, role, created_at
      FROM users
      WHERE id = ?
    `).get(request.user.id)

    response.json({ user: toSafeUser(user) })
  })

  return router
}
