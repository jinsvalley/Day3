import session from 'express-session'

const DEFAULT_TTL = 7 * 24 * 60 * 60 * 1000

export class SQLiteSessionStore extends session.Store {
  constructor(db, { ttl = DEFAULT_TTL, cleanupInterval = 60 * 60 * 1000 } = {}) {
    super()
    this.db = db
    this.ttl = ttl
    this.cleanupTimer = setInterval(() => {
      this.db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
    }, cleanupInterval)
    this.cleanupTimer.unref()
  }

  get(sid, callback) {
    try {
      const row = this.db
        .prepare('SELECT sess, expires_at FROM sessions WHERE sid = ?')
        .get(sid)

      if (!row) return callback(null, null)
      if (row.expires_at <= Date.now()) {
        this.db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid)
        return callback(null, null)
      }

      callback(null, JSON.parse(row.sess))
    } catch (error) {
      callback(error)
    }
  }

  set(sid, sessionData, callback = () => {}) {
    try {
      const expiresAt = sessionData.cookie?.expires
        ? Date.parse(sessionData.cookie.expires)
        : Date.now() + this.ttl

      this.db.prepare(`
        INSERT INTO sessions (sid, sess, expires_at) VALUES (?, ?, ?)
        ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expires_at = excluded.expires_at
      `).run(sid, JSON.stringify(sessionData), expiresAt)
      callback(null)
    } catch (error) {
      callback(error)
    }
  }

  touch(sid, sessionData, callback = () => {}) {
    try {
      const expiresAt = sessionData.cookie?.expires
        ? Date.parse(sessionData.cookie.expires)
        : Date.now() + this.ttl
      this.db.prepare('UPDATE sessions SET expires_at = ? WHERE sid = ?').run(expiresAt, sid)
      callback(null)
    } catch (error) {
      callback(error)
    }
  }

  destroy(sid, callback = () => {}) {
    try {
      this.db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid)
      callback(null)
    } catch (error) {
      callback(error)
    }
  }

  close() {
    clearInterval(this.cleanupTimer)
  }
}
