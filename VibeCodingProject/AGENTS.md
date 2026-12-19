# ROBO/ROOM project guidance

## Current phase

The project has a React/Vite UI and an Express/SQLite MVP for authentication,
mock orders, user-owned robots, and robot-specific skills. Real payment and
physical robot control are not implemented.

## Architecture and security

- Keep the frontend in `src/` and the Express API in `server/`.
- Route frontend API requests through Vite's `/api` proxy; keep API port 3002
  bound to loopback during local development.
- Do not trust client-side role, owner, price, compatibility, or order data.
  The backend must enforce authorization and derive user identity from its
  authenticated session.
- Hash passwords with Argon2id and use secure, server-managed sessions.
  Never commit secrets or real personal data.
- Keep the database behind repositories and versioned migrations. Use
  parameterized SQL, foreign keys, and user-scoped queries.
- Separate a purchased skill entitlement from each robot's installation and
  activation state. Simulated commands must never control physical movement.
- Use only fictional product names and locally created concept art; do not
  imply the demo products are available for real purchase.

## Useful commands

- `npm run dev` — start the Vite UI on port 5173 and Express API on port 3002.
- `npm run build` — build the frontend.
- `npm run lint` — lint JavaScript with oxlint.
- `npm --prefix server start` — start the API only.
- Copy `server\.env.example` to `server\.env` and set a random
  `SESSION_SECRET` of at least 32 bytes before starting the API.

## Approved product decisions

- MVP ownership registration is based on orders created by this store.
- Skill licenses are per robot; one robot cannot be charged twice for the
  same skill.
- The initial UI locale is Korean with KRW prices.
- A future first-admin account must be bootstrapped from environment secrets,
  never a hard-coded password or public signup flag.
