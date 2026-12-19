# ROBO/ROOM

ROBO/ROOM is a concept e-commerce and skill-store experience for fictional
companion and quadruped robots. The React storefront uses an Express API backed
by SQLite for local accounts, mock robot orders, robot ownership, and
per-robot skill entitlements and settings.

## Stack

- React 19 + Vite + JavaScript
- Tailwind CSS 4, React Router, Zustand, and Lucide icons
- Node.js + Express 5
- SQLite through `better-sqlite3`, with versioned SQL migrations
- Argon2id password hashes and SQLite-backed server sessions

## Requirements

- Node.js 24 LTS (Node.js 22.12+ is expected to work with the current Vite
  toolchain)
- npm

## Run locally

Install dependencies and create a local environment file:

```powershell
npm install
npm --prefix server install
Copy-Item server\.env.example server\.env
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Set the generated random value as `SESSION_SECRET` in `server\.env`, then run:

```powershell
npm run dev
```

The UI runs at `http://127.0.0.1:5173` and the API at
`http://127.0.0.1:3002`. Vite proxies `/api` requests to the API. On first
startup, SQLite migrations and the fictional catalog seed run automatically;
the default database file is `server\data\robo-room.sqlite`. Override it with
`DB_PATH` in `server\.env`.

The API requires a `SESSION_SECRET` of at least 32 bytes. Keep `server\.env`
and the SQLite database local; neither should be committed.

Build and lint the frontend:

```powershell
npm run build
npm run lint
```

## Implemented interactions

- Browse and filter four fictional robot models and eight example skills.
- Create an account and sign in; passwords are stored as Argon2id hashes.
- Place a mock robot order. The server validates current catalog prices and
  inventory, stores the order, and creates owned robot records.
- View only the signed-in user's order history and robots.
- Rename each robot, check model/skill compatibility, grant or mock-purchase a
  skill, and simulate installation, activation, and per-robot settings.
- Persist sessions, orders, ownership, entitlements, installation state,
  settings, and simulator-only command history in SQLite.

Mock purchases do not charge money. Simulator commands never control physical
robots. Password reset, admin catalog management, and real payment/device
connections are not part of this phase.

Product names, prices, stock, specifications, connection states, and images
are fictional concept content, not real offers or availability.

## Product and engineering documents

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database design](docs/DATABASE.md)
- [API specification](docs/API.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](CHANGELOG.md)

Read [AGENTS.md](AGENTS.md) before making changes.
