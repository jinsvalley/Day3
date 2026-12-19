# Database design (planned)

No database or user data is created in Phase 1. The schema below is the planned
SQLCipher-backed SQLite model. The Electron main process owns every query and
migration.

## Entity relationship diagram

```mermaid
erDiagram
  USERS ||--o{ CALENDARS : owns
  USERS ||--o{ TASKS : owns
  USERS ||--o{ EVENTS : owns
  USERS ||--o{ EVENT_EXCEPTIONS : owns
  USERS ||--o| USER_SETTINGS : configures
  CALENDARS ||--o{ TASKS : categorizes
  CALENDARS ||--o{ EVENTS : contains
  CALENDARS ||--o| USER_SETTINGS : may_be_default_for
  EVENTS ||--o{ EVENT_EXCEPTIONS : overrides
```

## Planned tables and constraints

Use UUID identifiers generated in the Electron main process and stored as canonical text (or
consistent 16-byte blobs). Store timestamps as UTC ISO-8601 text or integer
epoch values consistently; store local timezone identifiers separately when
needed for recurrence semantics. Enable `PRAGMA foreign_keys = ON` on every
connection.

### `users`

| Column | Constraint / meaning |
|---|---|
| `id` | UUID primary key |
| `username` | Required, normalized for lookup, unique |
| `email` | Nullable, normalized when present, unique when non-null |
| `password_hash` | Argon2id encoded hash; never plaintext |
| `created_at`, `updated_at` | Required timestamps |

SQLite partial unique indexes can enforce uniqueness for non-null normalized
email. Username and email normalization rules must be explicit and consistent
at registration and login.

### `calendars`

| Column | Constraint / meaning |
|---|---|
| `id` | UUID primary key |
| `user_id` | Required FK to `users(id)` with cascade on user deletion |
| `name` | Required, non-empty |
| `color` | Optional validated color token/value |
| `is_visible` | Required boolean, default true |
| `position` | Per-user display order |
| `created_at`, `updated_at` | Required timestamps |

Unique `(user_id, id)` to support composite ownership FKs, and unique
`(user_id, name)` if calendar names are case-normalized.

### `tasks`

| Column | Constraint / meaning |
|---|---|
| `id` | UUID primary key |
| `user_id` | Required FK to `users(id)` with cascade |
| `calendar_id` | Optional calendar FK; null means unassigned |
| `title` | Required, non-empty |
| `notes` | Optional |
| `due_at` | Optional due instant/date |
| `completed_at` | Null while open; timestamp when completed |
| `created_at`, `updated_at` | Required timestamps |

Use `UNIQUE(user_id, id)` and composite
`FOREIGN KEY(user_id, calendar_id) REFERENCES calendars(user_id, id)` so a task
cannot point to another user's calendar. Add indexes on `(user_id, completed_at,
due_at)` and `(user_id, calendar_id, due_at)` for scoped lists and calendar
windows. Calendar UI derives due-task entries from this table; no duplicate
event record is inserted.

### `events`

| Column | Constraint / meaning |
|---|---|
| `id` | UUID primary key |
| `user_id` | Required FK to `users(id)` with cascade |
| `calendar_id` | Required calendar FK |
| `title` | Required, non-empty |
| `description` | Optional |
| `starts_at`, `ends_at` | Required base occurrence boundaries |
| `timezone` | IANA timezone identifier for recurring wall-time rules |
| `all_day` | Required boolean |
| `recurrence_rule` | Nullable validated rule; null for one-off event |
| `recurrence_until` | Optional finite end boundary |
| `created_at`, `updated_at` | Required timestamps |

Use `UNIQUE(user_id, id)` and a composite ownership FK from `(user_id,
calendar_id)` to `calendars(user_id, id)`. Index `(user_id, calendar_id,
starts_at)` for calendar windows. Define recurrence syntax and compatibility
before implementing rule parsing.

### `event_exceptions`

| Column | Constraint / meaning |
|---|---|
| `id` | UUID primary key |
| `user_id` | Required user scope |
| `event_id` | Required recurring event FK |
| `original_start` | Required identity of the occurrence being changed |
| `is_cancelled` | Required boolean |
| `title`, `starts_at`, `ends_at`, `description` | Nullable override values |
| `created_at`, `updated_at` | Required timestamps |

Use a composite FK `(user_id, event_id)` to `events(user_id, id)`, cascade on
series deletion, and unique `(event_id, original_start)` so each occurrence
has at most one override/cancellation. The original occurrence identity
remains stable even when an override moves its displayed start time.

### `user_settings`

| Column | Constraint / meaning |
|---|---|
| `user_id` | Primary key and FK to `users(id)` with cascade |
| `default_calendar_id` | Optional calendar FK, constrained to same user |
| `week_starts_on` | Validated integer 0–6 |
| `timezone` | Optional IANA timezone identifier |
| `created_at`, `updated_at` | Required timestamps |

Use a composite FK `(user_id, default_calendar_id)` to
`calendars(user_id, id)`. Calendar-specific visibility/color/order remain on
`calendars`, allowing multiple calendars per user.

## Database and key lifecycle

The eventual database path is Electron's `app.getPath('userData')` directory.
Use SQLCipher-enabled SQLite through the Electron main process. The current
candidate is `better-sqlite3-multiple-ciphers`; verify the SQLCipher codec and
rebuild the native module for Electron's ABI on Windows and macOS before
adoption. Run migrations only through validated main-process services; include
a schema version and transactional upgrades.

At first database creation, the Electron main process generates a
cryptographically random key with Node's `crypto` module, protects it using
Electron `safeStorage` backed by the OS, and applies it before writing user
data. Verify secure storage is available and never silently fall back to
plaintext storage. The key is never hardcoded, committed, derived from a
password, logged, or returned to the renderer. A missing key for an existing
database is a hard recovery condition—not permission to initialize over the
database. Losing the key makes that database unrecoverable absent a separately
designed and tested backup/export recovery process. Do not promise
password-reset recovery for an encryption key.
