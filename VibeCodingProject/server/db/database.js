import Database from 'better-sqlite3'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedCatalog } from './seed.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const configuredPath = process.env.DB_PATH
const databasePath = configuredPath
  ? path.resolve(process.cwd(), configuredPath)
  : path.resolve(currentDirectory, '../data/robo-room.sqlite')

mkdirSync(path.dirname(databasePath), { recursive: true })

export const db = new Database(databasePath)
db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')
db.pragma('busy_timeout = 5000')

db.exec(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY NOT NULL,
    applied_at TEXT NOT NULL
  )
`)

const migrationDirectory = path.join(currentDirectory, 'migrations')
const migrationFiles = readdirSync(migrationDirectory)
  .filter((name) => /^\d+_.+\.sql$/i.test(name))
  .sort()

for (const filename of migrationFiles) {
  const version = filename.split('_', 1)[0]
  const isApplied = db
    .prepare('SELECT 1 FROM schema_migrations WHERE version = ?')
    .get(version)

  if (isApplied) continue

  const sql = readFileSync(path.join(migrationDirectory, filename), 'utf8')
  const applyMigration = db.transaction(() => {
    db.exec(sql)
    db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)')
      .run(version, new Date().toISOString())
  })
  applyMigration()
}

seedCatalog(db)

export { databasePath }
