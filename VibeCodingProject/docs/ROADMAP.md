# Roadmap

## Phase 1 — Project setup and UI prototype (complete)

- [x] React/Vite storefront and responsive navigation.
- [x] Fictional robot and skill catalog, search/filter, detail, and comparison.
- [x] Express API project and Vite proxy.
- [x] Project requirements, architecture, schema, API, and agent documents.

## Phase 2 — SQLite and authentication (MVP complete; follow-ups remain)

- [x] SQLite migrations, foreign keys, indexes, and idempotent catalog seed.
- [x] Argon2id signup/login, server-side SQLite sessions, CSRF token, and
  authentication rate limit.
- [x] Profile display-name update and protected customer routes.
- [x] Integration coverage for signup, session-authenticated requests, and
  cross-user data isolation.
- [ ] Password change/reset and first-admin bootstrap from environment
  credentials.

## Phase 3 — Robot commerce (MVP complete; follow-ups remain)

- [x] Server catalog endpoints and mock checkout with database prices/stock.
- [x] Transactional inventory decrement, order/item persistence, and
  idempotent checkout.
- [x] User-scoped order history and robot ownership derived from orders.
- [x] Integration coverage for checkout replay, order persistence, and robot
  ownership.
- [ ] Dedicated inventory concurrency tests.

## Phase 4 — My Robots (MVP complete)

- [x] Per-user robot listing/detail and nickname management.
- [x] Firmware, serial, connection simulation, and installed skill display.

## Phase 5 — Robot Skill Store (MVP complete; extension tests remain)

- [x] Model capability compatibility and incompatible-skill rejection.
- [x] Free entitlements and per-robot mock skill purchases with duplicate
  prevention.
- [x] Separate entitlement and installation state, activation, and per-robot
  settings.

## Phase 6 — Simulator and administration (in progress)

- [x] Simulator-only install, activation, and settings command history.
- [ ] Deterministic failure simulation and retry behavior.
- [ ] Protected catalog, inventory, skill, compatibility, release, and sales
  management screens.
- No physical robot movement commands in this phase.

## Phase 7 — Testing and deployment (in progress)

- [x] Run frontend lint/build and verify SQLite migration/seed.
- [x] Add an integration test for account isolation, checkout, compatibility,
  entitlements, simulator state, and settings.
- [ ] Accessibility and responsive review, backups/migrations, deployment
  configuration, and operational monitoring.
