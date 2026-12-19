# Changelog

## 0.1.1 — Electron desktop shell

- Replaced the Tauri/Rust host with an Electron main process and a restricted
  preload bridge.
- Kept the React/Vite, Tailwind CSS, Zustand, and FullCalendar renderer.
- Added Electron development and Windows/macOS packaging scripts.
- Updated architecture, database, security, and setup documentation for
  Electron.
- Authentication, database access, and task/calendar CRUD remain unimplemented.

## 0.1.0 — Phase 1 scaffold

- Added the initial React/Vite productivity shell and read-only schedule
  preview.
- Documented multi-account, SQLCipher, recurring event, ownership, and recovery
  requirements.
