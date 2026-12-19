# Roadmap

## Phase 1 — Electron scaffold (current)

- [x] Create Electron main/preload and React/Vite JavaScript project structure.
- [x] Keep context isolation and sandbox enabled; disable renderer Node access.
- [x] Add Tailwind CSS, Zustand, and FullCalendar React plugins.
- [x] Add responsive sample productivity shell and Windows/macOS packaging
  scripts.
- [x] Document approved product choices, security boundaries, schema, and
  roadmap.
- [x] Verify the frontend production build.
- [ ] Validate the Electron desktop launch and Windows packaging.
- [ ] No authentication, persistence, or CRUD in this phase.

## Phase 2 — local foundation (planned; not started)

- Evaluate and validate the SQLCipher-enabled SQLite driver with Electron
  native-module rebuilds on Windows and macOS.
- Add main-process database services, `safeStorage` key handling, the
  `app.getPath('userData')` path, and versioned migrations.
- Implement multiple local accounts, unique usernames, optional unique email,
  Argon2id password verification, and session restoration through OS-backed
  `safeStorage`.
- Validate unauthorized IPC, key loss, and recovery behavior; never regenerate
  a database key for an existing encrypted database.

## Phase 3 — task and calendar workflows (planned; not started)

- Implement user-scoped task/calendar services behind allowlisted IPC
  operations in the Electron main process.
- Add calendar settings, due-date task projection, event CRUD, recurrence rules,
  and exception/override handling.
- Add focused security, migration, recurrence, timezone, and UI tests.

## Phase 4 — recovery and release readiness (planned; not started)

- Design/test secure backup/export and recovery before relying on persistent
  user data.
- Review accessibility, platform packaging, update behavior, and data-retention
  UX.
- Validate Windows packages and build/sign macOS packages on macOS or macOS CI.
