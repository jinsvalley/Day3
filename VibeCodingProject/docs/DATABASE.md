# Database design

The API initializes SQLite on startup using ordered SQL migrations. The default
file is `server/data/robo-room.sqlite`; set `DB_PATH` to choose another
location. Foreign-key enforcement, WAL mode, and a busy timeout are enabled.
The fictional catalog is seeded idempotently after migrations.

## Entity relationship diagram

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--o{ ORDERS : places
  USERS ||--o{ USER_ROBOTS : owns
  ROBOT_PRODUCTS ||--o{ ROBOT_MODELS : groups
  ROBOT_MODELS ||--o{ ROBOT_CAPABILITIES : supports
  ROBOT_MODELS ||--o{ USER_ROBOTS : instantiates
  ROBOT_MODELS ||--o{ SKILL_COMPATIBILITY : validates
  SKILLS ||--o{ SKILL_COMPATIBILITY : supports
  ORDERS ||--|{ ORDER_ITEMS : contains
  USER_ROBOTS ||--o{ SKILL_ENTITLEMENTS : licenses
  SKILLS ||--o{ SKILL_ENTITLEMENTS : grants
  USER_ROBOTS ||--o{ ROBOT_SKILLS : installs
  SKILLS ||--o{ ROBOT_SKILLS : installed_as
  ROBOT_SKILLS ||--o| ROBOT_SKILL_SETTINGS : configures
  ROBOT_SKILLS ||--o{ DEVICE_COMMANDS : simulates
```

## Core tables and invariants

| Table | Important fields and constraints |
|---|---|
| `users` | UUID text PK, case-insensitive unique email, Argon2id password hash, `customer`/`admin` role, timestamps |
| `sessions` | Express session ID, serialized session, expiration timestamp; expired rows are cleaned up |
| `robot_products` | Product family, category (`companion-dog`/`quadruped`), description, publish state |
| `robot_models` | Product FK, unique SKU, `basic`/`premium` tier, integer KRW price, stock, firmware and JSON capabilities |
| `robot_capabilities` | Model FK and capability key; unique `(model_id, capability_key)` |
| `skills` | Unique slug, version, integer KRW price, category, requirements, settings schema, release state |
| `skill_compatibility` | Model/skill pair, supported flag, required capabilities and unsupported reason |
| `orders` | User FK, mock-only payment method, `mock-paid`/`cancelled` state, total snapshot, unique user/idempotency key |
| `order_items` | Order FK, robot-model or skill reference, quantity and unit-price snapshot; CHECK constraint ties item type to its reference |
| `user_robots` | User/model FKs, source order item, nickname, unique serial number, firmware, simulated online/offline state |
| `skill_entitlements` | User/robot/skill FKs, optional order item for paid skill purchases, free/mock-purchase type and active/revoked state; unique per user/robot/skill |
| `robot_skills` | User/robot/skill entitlement FKs, purchased/pending/installed/failed state, activation flag and timestamps; unique per robot/skill |
| `robot_skill_settings` | One validated JSON settings record per robot-skill installation |
| `device_commands` | Install/activation/settings/run command payload and result; database CHECK requires `simulator_only = 1` |

Indexes cover session expiration, order history, model/product lookup, user
robot lists, skill compatibility/entitlements, and simulator command history.
JSON columns use SQLite `json_valid` checks.

## Ownership and purchase rules

- Robot ownership is created only inside the authenticated user's successful
  mock checkout transaction. The server validates current catalog prices and
  stock, decrements inventory, inserts the order/items, and creates the owned
  robots atomically.
- Customer API queries use the session user ID. Cross-user robot lookups return
  not found; a client-supplied owner ID is never accepted as authorization.
- Skill compatibility is checked against the selected robot model in SQLite.
  Incompatible skills cannot be purchased or installed.
- Skill entitlement and robot installation are separate records. A paid skill
  purchase does not imply a successful installation.
- Paid entitlements create a mock skill order item and point to it; free
  entitlements do not require an order item. Both are unique per robot.
- Installation, activation, deactivation, settings updates, and skill runs are
  recorded as simulator-only device commands. No physical device protocol is
  connected.
- Passwords are never stored in plaintext. Do not commit the database, session
  secret, or real personal data.
