# Architecture

## Phase 1 implementation

```text
React renderer (src/)
  ├─ Components: responsive shell, sample tasks, sample FullCalendar view
  ├─ Zustand: ephemeral navigation/calendar UI state only
  └─ Vite + Tailwind CSS
          │
          └─ Electron main process (electron/main.cjs)
                ├─ BrowserWindow with sandbox + context isolation
                ├─ Narrow preload bridge (electron/preload.cjs)
                └─ Allowlisted IPC handler (app:get-version)
```

The sample task/event content is static presentation data. There is no
authentication, persistence, SQL access, or CRUD behavior in this phase.

## Planned data/security boundaries

```text
React renderer
  └─ allowlisted API exposed by contextBridge
       └─ validated ipcMain handlers
            └─ Electron main-process services
                 ├─ Authentication/session service
                 ├─ Authorization: derive user from main-process session
                 ├─ OS-protected secrets through Electron safeStorage
                 └─ Repository layer → SQLCipher SQLite → migrations
```

- Only the Electron main process opens the database or executes queries.
  Renderer code must not use Node APIs, access SQLite, hold the SQLCipher key,
  or decide authorization.
- Keep `nodeIntegration: false`, `contextIsolation: true`, and `sandbox: true`.
  The preload may expose only narrow named operations via `contextBridge`; do
  not expose generic `send`, `invoke`, filesystem, or SQL APIs.
- Validate every IPC payload in the main process. Every repository operation
  derives the authenticated user from main-process session state and applies
  user scoping. A renderer-supplied user ID is never authorization.
- Store account passwords as Argon2id hashes, not reversible encryption.
- Store an opaque revocable session credential using Electron `safeStorage`
  backed by the OS; never retain the plaintext password.
- Generate a random SQLCipher database key once in the main process and protect
  it with `safeStorage`. Never hardcode, log, derive from a password, or expose
  the key over IPC. Refuse startup if secure storage is unavailable.
- Resolve the encrypted database under `app.getPath('userData')`, not the
  repository or current working directory. Apply restrictive filesystem
  permissions where supported.
- Candidate SQLite driver: `better-sqlite3-multiple-ciphers` for SQLCipher
  support in the Electron main process. Validate its SQLCipher configuration
  and rebuild its native module for the Electron ABI on Windows and macOS
  before adopting it. Keep ordered, versioned SQL migrations.
- If an existing database is present but its key is missing or invalid, stop
  with a recovery error. Do not create a replacement database over it.
- Key loss means no decryption absent a separately established backup/export
  recovery mechanism. Define and test recovery before persistent production
  data is used.

## Recurrence and derived calendar view

Store recurring schedules as a series with a recurrence rule, date boundaries,
and a stable series ID. Keep skipped instances and edited occurrences in a
separate exception/override model keyed to the series and original occurrence
date. This preserves series changes while allowing one occurrence to move or
change. Materialize occurrences only for display/query windows; avoid writing
one event row per indefinitely recurring instance.

Calendar output is a projection of event occurrences plus tasks with due
dates. A due-dated task is rendered from its task row and is never duplicated
as an event row. Completion and due-date updates therefore have one source of
truth.

## Future migration and validation expectations

Migrations must be ordered, transactional where SQLite permits, and recorded
with a schema version. Validate ownership constraints and foreign keys in the
main process; test migration from an empty database and every supported prior
version. Do not create the actual database in this scaffold phase.
