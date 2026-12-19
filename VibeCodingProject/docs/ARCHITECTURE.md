# Architecture

## Current MVP

```text
Browser
  └─ React pages/components (src/)
       ├─ Auth context + REST API client
       ├─ React Router and protected account routes
       ├─ Zustand: browser-persisted cart only
       └─ Vite + Tailwind CSS
            └─ /api proxy → Express API (server/)
                               ├─ Auth routes, CSRF, rate limit
                               ├─ Commerce and robot-skill routes
                               ├─ Ownership/compatibility policy
                               ├─ Simulator-only command service
                               └─ SQLite migrations + prepared queries
```

SQLite is the source of truth for users, sessions, inventory, orders, robot
ownership, skill entitlements, installations, and per-robot settings. The
browser only retains the shopping cart; the server recalculates order prices,
checks stock, creates ownership, and enforces user scoping.

## Security boundaries

- Keep business rules and ownership checks in Express, not React.
- Use parameterized SQL and scope every customer query to the authenticated
  session user ID.
- Use `HttpOnly`, `SameSite=Lax` sessions, `Secure` cookies in production,
  CSRF tokens for state-changing requests, and a login rate limit.
- Hash passwords with Argon2id. Never store plaintext passwords or commit
  session secrets.
- Treat browser prices and compatibility as display-only; recompute both on
  the server before creating any order or entitlement.
- Separate entitlement, installation, activation, and device-command state.
- The simulator only changes mock state. Never issue real movement/autonomy
  commands until device identity, authorization, safety, and vendor interfaces
  have been validated.

## Future platform expansion

Keep API contracts and ownership rules independent of SQLite-specific details.
A future PostgreSQL/Supabase migration should preserve the ownership and
uniqueness constraints documented in [DATABASE.md](DATABASE.md). Physical
device adapters and admin management are not implemented.
