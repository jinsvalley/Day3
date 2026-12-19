# API specification

Local development base URL: `http://127.0.0.1:3002`. The Vite frontend proxies
`/api` to this service. JSON is used for request and response bodies.

## Session and security

- The API uses an `HttpOnly`, `SameSite=Lax` session cookie persisted in SQLite.
- `SESSION_SECRET` must be at least 32 bytes and is read from the server
  environment.
- Fetch `GET /api/auth/csrf` before a state-changing request. The returned
  token is also returned after signup/login. Send it as `X-CSRF-Token`.
- Passwords must be at least 12 characters on signup and are hashed with
  Argon2id.
- Customer resources are looked up using the authenticated session user ID;
  client-supplied user IDs are not accepted as ownership proof.
- The checkout and skill purchases below are simulations; they do not capture
  payment details or charge money.

## Implemented routes

| Method / path | Auth | Purpose |
|---|---|---|
| `GET /api/health` | No | API health |
| `GET /api/auth/csrf` | No | Create/return a CSRF token |
| `POST /api/auth/signup` | CSRF | Create customer account and session |
| `POST /api/auth/login` | CSRF | Verify credentials and rotate session |
| `POST /api/auth/logout` | CSRF | Destroy current session |
| `GET /api/auth/me` | Optional | Return current safe profile or `null` |
| `PATCH /api/auth/me` | Auth + CSRF | Update display name |
| `GET /api/robots` | No | List published models; filters: `category`, `tier`, `search` |
| `GET /api/skills` | No | List released skills |
| `POST /api/orders/mock-checkout` | Auth + CSRF | Validate prices/stock, record order, and create owned robots |
| `GET /api/orders` | Auth | List only the current user's orders |
| `GET /api/me/robots` | Auth | List robots derived from that user's orders |
| `GET /api/me/robots/:robotId` | Auth | Read one owned robot |
| `PATCH /api/me/robots/:robotId` | Auth + CSRF | Change the robot nickname |
| `GET /api/me/robots/:robotId/skills` | Auth | Read compatibility, entitlement, install state, and settings |
| `POST /api/me/robots/:robotId/skills/:skillId/purchase` | Auth + CSRF | Grant a free skill or create a mock skill purchase for that robot |
| `POST /api/me/robots/:robotId/skills/:skillId/install` | Auth + CSRF | Simulate installing an entitled skill |
| `PATCH /api/me/robots/:robotId/skills/:skillId/activation` | Auth + CSRF | Simulate activation/deactivation |
| `POST /api/me/robots/:robotId/skills/:skillId/run` | Auth + CSRF | Run an active, installed skill in the virtual simulator |
| `PUT /api/me/robots/:robotId/skills/:skillId/settings` | Auth + CSRF | Validate and persist per-robot settings |

Validation errors return `422`, missing resources `404`, incompatible or
conflicting state `409`, unauthenticated requests `401`, and unentitled skill
operations `403`. Cross-user robot lookups intentionally return `404`.

### Mock checkout request

```json
{
  "idempotencyKey": "a-valid-uuid",
  "items": [{ "modelId": "momo-pup-basic", "quantity": 1 }]
}
```

Prices and stock are loaded from SQLite, not trusted from the request. Order
creation, inventory decrement, order items, and user-owned robot creation run
in a single transaction.

### Skill state and simulation

Entitlement and installation are separate database records. Skill state is
reported as `available`, `purchased`, `pending-installation`, `installed`,
`active`, `disabled`, `failed`, `unavailable`, or `revoked`. Only installed and
active skills can be run. The simulator records install, activation,
deactivation, settings, and run commands with `simulator_only = 1`; it has no
physical-device adapter.

## Not implemented

Password reset/change, admin management endpoints, external payment, and
physical robot/device commands are not available in this phase.
