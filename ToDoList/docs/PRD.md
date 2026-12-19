# Product requirements — Daylight

## Product intent

A calm personal desktop planner that combines to-dos and calendars while
keeping personal data local to the device. One installation supports multiple
independent local users.

## Approved product decisions

- Platform: Electron desktop application for Windows and macOS.
- Renderer: React and JavaScript (not TypeScript), Vite, Tailwind CSS,
  Zustand, and FullCalendar React with dayGrid, timeGrid, and interaction
  plugins.
- Accounts: username is required and unique; email is optional and unique when
  present. Sign-in accepts either username or email plus password.
- Session persistence: remember the signed-in user across app restarts using
  Electron `safeStorage` and OS-backed encryption. Never store plaintext
  passwords or credentials in renderer local storage.
- Storage: local SQLite encrypted with SQLCipher.
- Events: recurring events are in scope.
- Todos with due dates appear on the calendar as a derived projection; they do
  not create duplicate event rows.

## Phase 1: implemented scope

- Electron main process, restricted preload bridge, and React/Vite renderer.
- Secure BrowserWindow defaults: context isolation and sandbox enabled, Node
  integration disabled.
- Responsive sample productivity shell with static sample tasks and schedule.
- Documentation for planned security, data model, and phased delivery.

This phase does **not** implement account creation/login, OS credential
storage, SQLite/SQLCipher, database migrations, durable data, CRUD, or
synchronization. Sample UI data is not real user data and is not persisted.

## Planned capabilities

### Accounts and privacy (future phase)

- Create, authenticate, switch, and delete local accounts.
- Store only Argon2id password hashes with unique per-user salts and a
  versioned, tunable work configuration.
- Keep account records scoped by user; every main-process operation checks the
  authenticated user rather than trusting a user ID supplied by the renderer.
- Remember login using an OS-protected opaque session token, not a plaintext
  password.

### Tasks and calendars (future phase)

- Create and manage tasks, completion state, optional due dates, and optional
  calendar assignment.
- Create multiple named calendars with per-user display settings.
- Create one-off and recurring events, with exceptions and per-instance
  overrides.
- Render due-dated tasks alongside events without copying tasks into event
  records.

## Security and recovery constraints

The future SQLCipher key is cryptographically random, generated once in the
Electron main process, and protected using Electron `safeStorage` backed by the
operating system. It must not be hardcoded, committed, logged, exposed to the
renderer, or derived from the user's password. Existing database data must
never be recreated automatically when its key is missing. Loss of the key
means the database cannot be decrypted; there is no password reset that can
recover it. Before shipping persistence, define and test an explicit encrypted
backup/export recovery flow and clearly communicate its limitations. Until
that exists, users must understand that a lost key can mean permanent data
loss.
