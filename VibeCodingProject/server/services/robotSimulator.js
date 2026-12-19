import { randomUUID } from 'node:crypto'

function recordSimulatedCommand(db, { userId, robotId, skillId, commandType, payload, now }) {
  db.prepare(`
    INSERT INTO device_commands
      (id, user_id, robot_id, skill_id, command_type, payload_json, status, simulator_only, created_at, completed_at)
    VALUES (?, ?, ?, ?, ?, ?, 'succeeded', 1, ?, ?)
  `).run(
    randomUUID(),
    userId,
    robotId,
    skillId,
    commandType,
    JSON.stringify(payload),
    now,
    now,
  )
}

export function installSkillInSimulator(db, { userId, robotId, skillId }) {
  const now = new Date().toISOString()
  const install = db.transaction(() => {
    const robotSkill = db.prepare(`
      SELECT rs.id, rs.installation_status
      FROM robot_skills rs
      JOIN skill_entitlements e ON e.id = rs.entitlement_id AND e.status = 'active'
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.skill_id = ?
    `).get(userId, robotId, skillId)

    if (!robotSkill) return null
    if (robotSkill.installation_status === 'installed') return robotSkill

    db.prepare(`
      UPDATE robot_skills
      SET installation_status = 'pending-installation', updated_at = ?
      WHERE id = ?
    `).run(now, robotSkill.id)

    recordSimulatedCommand(db, {
      userId,
      robotId,
      skillId,
      commandType: 'install',
      payload: { simulatorOnly: true },
      now,
    })

    db.prepare(`
      UPDATE robot_skills
      SET installation_status = 'installed', is_active = 0, installed_at = ?, updated_at = ?
      WHERE id = ?
    `).run(now, now, robotSkill.id)

    return { ...robotSkill, installation_status: 'installed', is_active: 0 }
  })

  return install()
}

export function setSimulatedSkillActive(db, { userId, robotId, skillId, active }) {
  const now = new Date().toISOString()
  const update = db.transaction(() => {
    const robotSkill = db.prepare(`
      SELECT rs.id, rs.installation_status
      FROM robot_skills rs
      JOIN skill_entitlements e ON e.id = rs.entitlement_id AND e.status = 'active'
      WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.skill_id = ?
    `).get(userId, robotId, skillId)

    if (!robotSkill) return { error: 'entitlement' }
    if (robotSkill.installation_status !== 'installed') return { error: 'not-installed' }

    db.prepare('UPDATE robot_skills SET is_active = ?, updated_at = ? WHERE id = ?')
      .run(active ? 1 : 0, now, robotSkill.id)

    recordSimulatedCommand(db, {
      userId,
      robotId,
      skillId,
      commandType: active ? 'activate' : 'deactivate',
      payload: { active, simulatorOnly: true },
      now,
    })

    return { isActive: active }
  })

  return update()
}

export function runSkillInSimulator(db, { userId, robotId, skillId }) {
  const robotSkill = db.prepare(`
    SELECT
      rs.installation_status, rs.is_active, s.id AS skill_id, s.name AS skill_name,
      settings.settings_json
    FROM robot_skills rs
    JOIN skill_entitlements e ON e.id = rs.entitlement_id AND e.status = 'active'
    JOIN skills s ON s.id = rs.skill_id
    LEFT JOIN robot_skill_settings settings ON settings.robot_skill_id = rs.id
    WHERE rs.user_id = ? AND rs.robot_id = ? AND rs.skill_id = ?
  `).get(userId, robotId, skillId)

  if (!robotSkill) return { error: 'entitlement' }
  if (robotSkill.installation_status !== 'installed') return { error: 'not-installed' }
  if (!robotSkill.is_active) return { error: 'not-active' }

  const settings = robotSkill.settings_json ? JSON.parse(robotSkill.settings_json) : {}
  const message = robotSkill.skill_id === 'hello-styles'
    ? `인사말 미리보기: ${settings.greeting ?? '안녕, 오늘도 반가워!'}`
    : `${robotSkill.skill_name} 기능을 가상 로봇에서 실행했습니다.`
  const now = new Date().toISOString()

  recordSimulatedCommand(db, {
    userId,
    robotId,
    skillId,
    commandType: 'run',
    payload: { simulatorOnly: true, message },
    now,
  })

  return { message, simulatorOnly: true }
}
