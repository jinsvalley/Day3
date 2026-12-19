import { timingSafeEqual } from 'node:crypto'

export function requireAuth(db) {
  return (request, response, next) => {
    const userId = request.session?.userId
    if (!userId) return response.status(401).json({ error: '로그인이 필요합니다.' })

    const user = db.prepare(`
      SELECT id, email, display_name, role, created_at
      FROM users
      WHERE id = ?
    `).get(userId)

    if (!user) {
      return request.session.destroy((error) => {
        if (error) return next(error)
        response.status(401).json({ error: '로그인 세션이 만료되었습니다.' })
      })
    }

    request.user = user
    next()
  }
}

export function requireCsrf(request, response, next) {
  const expected = request.session?.csrfToken
  const supplied = request.get('x-csrf-token')

  if (!expected || !supplied) {
    return response.status(403).json({ error: '요청 보안 토큰이 없습니다. 새로고침 후 다시 시도하세요.' })
  }

  const expectedBuffer = Buffer.from(expected)
  const suppliedBuffer = Buffer.from(supplied)
  if (
    expectedBuffer.length !== suppliedBuffer.length ||
    !timingSafeEqual(expectedBuffer, suppliedBuffer)
  ) {
    return response.status(403).json({ error: '요청 보안 토큰이 올바르지 않습니다. 새로고침 후 다시 시도하세요.' })
  }

  next()
}

export function toSafeUser(user) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.display_name,
    role: user.role,
    createdAt: user.created_at,
  }
}
