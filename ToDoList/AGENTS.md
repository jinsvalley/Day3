# Project guidance

## Phase boundary

The project is a Phase 1 Electron + React/Vite scaffold. Sample tasks and
calendar events are presentation data, not persisted records. Do not implement
authentication, database access, or task/calendar CRUD until those phases are
approved.

## Structure and security

- The desktop shell uses Electron; the renderer is React with JavaScript and
  Vite.
- Keep components in `src/components/`, static preview data in `src/data/`, and
  UI-only state in `src/store/`.
- Renderer code must not access Node.js APIs, SQLite, credentials, or
  unrestricted IPC. Keep `nodeIntegration: false`, `contextIsolation: true`,
  and `sandbox: true`; expose only narrow methods from `electron/preload.cjs`
  with `contextBridge`.
- Validate every IPC payload in the Electron main process. Derive the active
  user from main-process session state; never trust a renderer-supplied user ID.
- Preserve the SQLCipher, OS-protected key storage, multi-account, and
  recurrence requirements documented in `docs/`.
- Keep the database under `app.getPath('userData')`. Never commit database
  files, credentials, encryption keys, or real personal data.
- Native SQLite modules must be rebuilt for Electron's ABI and tested on each
  target OS before release.
- Keep project changes inside `ToDoList/`; preserve the user-provided
  `text.md`.

## Useful commands

- `npm run dev` — start Vite and the Electron desktop shell.
- `npm run build` — build the renderer.
- `npm run package:win` / `npm run package:mac` — package for Windows/macOS.
