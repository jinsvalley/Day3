# Daylight — Personal Todo & Calendar

Daylight is a local-first desktop planner. This repository is currently the
**Phase 1 scaffold**: a React/Vite renderer inside an Electron desktop shell,
with a sample read-only calendar. Authentication, persistence, and task/event
editing are not implemented yet.

## Stack

- Electron main process + preload bridge, React 19 + Vite renderer, JavaScript
- Tailwind CSS 4, Zustand, and FullCalendar React (day grid, time grid, and
  interaction plugins)
- Planned persistence: Electron-main-owned SQLite with SQLCipher and
  versioned migrations

## Run the desktop app

```powershell
npm install
npm run dev
```

`npm run dev` starts Vite on `http://127.0.0.1:1420` and opens the Electron
window. To build the renderer, run `npm run build`.

## Package the desktop app

```powershell
npm run package:win
npm run package:mac
```

Windows packages can be built on Windows. macOS packages should be built and
signed on macOS or a macOS CI runner. Electron bundles Chromium and Node.js;
Rust, Cargo, MSVC, and WebView2 are not required for this Phase 1 shell.
Future native SQLite/SQLCipher modules will require Electron-ABI rebuilds and
platform-specific validation.

## Product decisions

- Multiple local accounts can exist in one app installation.
- A username is required; email is optional. Login accepts either.
- Remember-login credentials and the random SQLCipher key are protected by
  Electron `safeStorage` backed by the operating system.
- Recurring events are in scope.
- SQLCipher will encrypt the local database. Key loss makes the database
  unrecoverable without a separately designed and tested backup/export
  recovery process; the app must never silently regenerate a key for an
  existing database.

The renderer has no direct Node.js or database access. It communicates only
through allowlisted preload APIs and validated IPC handlers in the main
process.

See [PRD](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md),
[Database design](docs/DATABASE.md), [Roadmap](docs/ROADMAP.md), and
[Changelog](CHANGELOG.md).
