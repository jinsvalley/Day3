# Changelog

## 0.2.0 — SQLite accounts and commerce MVP

- Added versioned SQLite migrations, local catalog seeding, and SQLite-backed
  Express sessions.
- Added Argon2id signup/login/logout, CSRF protection, session rotation,
  authentication rate limiting, and protected account routes.
- Connected mock checkout to server-side price/stock validation, inventory
  decrement, user-scoped orders, and order-derived robot ownership.
- Added per-robot skill compatibility, free grants/mock purchases, installation
  and activation simulation, and persisted per-robot settings/command history.
- Added per-skill simulator test runs from robot management for installed,
  active skills; run commands are persisted without controlling physical robots.
- Connected the account, order, My Robots, and Skill Store screens to the API.
- Updated setup, API, database, architecture, and roadmap documentation.

## 0.1.0 — Phase 1 UI prototype

- Added the responsive ROBO/ROOM storefront, product comparison, sample skill
  store, account and robot-management previews, mock cart, and mock checkout.
- Added locally authored SVG robot concept art and fictional catalog content.
- Added an Express API health endpoint and Vite development proxy.
- Added product, architecture, database, API, and roadmap documentation.
- No real payment processing or physical robot communication is included.
