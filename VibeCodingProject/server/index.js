import express from 'express'
import rateLimit from 'express-rate-limit'
import session from 'express-session'
import { db, databasePath } from './db/database.js'
import { createAuthRouter } from './routes/auth.js'
import { createCommerceRouter } from './routes/commerce.js'
import { SQLiteSessionStore } from './sessionStore.js'

const port = Number(process.env.PORT ?? 3002)
const sessionSecret = process.env.SESSION_SECRET

if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
  throw new Error('SESSION_SECRET must be set to a random value of at least 32 bytes.')
}

const app = express()
const sessionStore = new SQLiteSessionStore(db)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '로그인 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' },
})

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.use(session({
  name: 'robo_room.sid',
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}))

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'robo-room-api',
    phase: '2-sqlite-auth-commerce',
  })
})

app.use('/api/auth', createAuthRouter({ db, authLimiter }))
app.use('/api', createCommerceRouter({ db }))

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found' })
})

app.use((error, _request, response, _next) => {
  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) console.error('[api] Request failed:', error)
  response.status(status).json({
    error: status >= 500 ? '서버에서 요청을 처리하지 못했습니다.' : error.message,
    ...(error.details ? { details: error.details } : {}),
  })
})

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`[api] Robot Commerce API listening on http://127.0.0.1:${port}`)
  console.log(`[api] SQLite database: ${databasePath}`)
})

function shutdown() {
  server.close((error) => {
    sessionStore.close()
    db.close()
    if (error) {
      console.error('[api] Failed to close HTTP server:', error)
      process.exitCode = 1
    }
  })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
