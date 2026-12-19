CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 50),
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE sessions (
  sid TEXT PRIMARY KEY NOT NULL,
  sess TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE robot_products (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('companion-dog', 'quadruped')),
  description TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE robot_models (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES robot_products(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  tier TEXT NOT NULL CHECK (tier IN ('basic', 'premium')),
  price_krw INTEGER NOT NULL CHECK (price_krw >= 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  firmware_version TEXT NOT NULL,
  capabilities_json TEXT NOT NULL CHECK (json_valid(capabilities_json)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE robot_capabilities (
  model_id TEXT NOT NULL REFERENCES robot_models(id) ON DELETE CASCADE,
  capability_key TEXT NOT NULL,
  PRIMARY KEY (model_id, capability_key)
);

CREATE TABLE skills (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('common', 'premium')),
  version TEXT NOT NULL,
  price_krw INTEGER NOT NULL CHECK (price_krw >= 0),
  description TEXT NOT NULL,
  requirement TEXT NOT NULL,
  required_capabilities_json TEXT NOT NULL CHECK (json_valid(required_capabilities_json)),
  settings_schema_json TEXT NOT NULL CHECK (json_valid(settings_schema_json)),
  is_released INTEGER NOT NULL DEFAULT 1 CHECK (is_released IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE skill_compatibility (
  model_id TEXT NOT NULL REFERENCES robot_models(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  is_compatible INTEGER NOT NULL CHECK (is_compatible IN (0, 1)),
  required_capabilities_json TEXT NOT NULL CHECK (json_valid(required_capabilities_json)),
  unsupported_reason TEXT,
  PRIMARY KEY (model_id, skill_id)
);

CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('mock-paid', 'cancelled')),
  payment_method TEXT NOT NULL CHECK (payment_method = 'mock'),
  total_krw INTEGER NOT NULL CHECK (total_krw >= 0),
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, idempotency_key)
);

CREATE TABLE order_items (
  id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('robot', 'skill')),
  robot_model_id TEXT REFERENCES robot_models(id) ON DELETE RESTRICT,
  skill_id TEXT REFERENCES skills(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  unit_price_krw INTEGER NOT NULL CHECK (unit_price_krw >= 0),
  CHECK (
    (item_type = 'robot' AND robot_model_id IS NOT NULL AND skill_id IS NULL) OR
    (item_type = 'skill' AND robot_model_id IS NULL AND skill_id IS NOT NULL)
  )
);

CREATE TABLE user_robots (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  model_id TEXT NOT NULL REFERENCES robot_models(id) ON DELETE RESTRICT,
  source_order_item_id TEXT NOT NULL REFERENCES order_items(id) ON DELETE RESTRICT,
  nickname TEXT NOT NULL CHECK (length(nickname) BETWEEN 1 AND 24),
  serial_number TEXT NOT NULL UNIQUE,
  firmware_version TEXT NOT NULL,
  connection_status TEXT NOT NULL DEFAULT 'offline' CHECK (connection_status IN ('online', 'offline')),
  created_at TEXT NOT NULL,
  UNIQUE (user_id, id)
);

CREATE TABLE skill_entitlements (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  robot_id TEXT NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE RESTRICT,
  order_item_id TEXT REFERENCES order_items(id) ON DELETE RESTRICT,
  entitlement_type TEXT NOT NULL CHECK (entitlement_type IN ('free', 'mock-purchase')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_at TEXT NOT NULL,
  UNIQUE (user_id, robot_id, skill_id),
  UNIQUE (user_id, robot_id, skill_id, id),
  FOREIGN KEY (user_id, robot_id) REFERENCES user_robots(user_id, id) ON DELETE CASCADE
);

CREATE TABLE robot_skills (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  robot_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  entitlement_id TEXT NOT NULL,
  installation_status TEXT NOT NULL DEFAULT 'purchased'
    CHECK (installation_status IN ('purchased', 'pending-installation', 'installed', 'failed')),
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  installed_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (user_id, robot_id, skill_id),
  FOREIGN KEY (user_id, robot_id, skill_id, entitlement_id)
    REFERENCES skill_entitlements(user_id, robot_id, skill_id, id) ON DELETE CASCADE
);

CREATE TABLE robot_skill_settings (
  robot_skill_id TEXT PRIMARY KEY NOT NULL REFERENCES robot_skills(id) ON DELETE CASCADE,
  settings_json TEXT NOT NULL CHECK (json_valid(settings_json)),
  updated_at TEXT NOT NULL
);

CREATE TABLE device_commands (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  robot_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  command_type TEXT NOT NULL CHECK (command_type IN ('install', 'activate', 'deactivate', 'settings')),
  payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed')),
  simulator_only INTEGER NOT NULL DEFAULT 1 CHECK (simulator_only = 1),
  created_at TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  FOREIGN KEY (user_id, robot_id, skill_id)
    REFERENCES robot_skills(user_id, robot_id, skill_id) ON DELETE CASCADE
);

CREATE INDEX idx_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_robot_models_product ON robot_models(product_id, tier);
CREATE INDEX idx_user_robots_user_created ON user_robots(user_id, created_at DESC);
CREATE INDEX idx_skill_compatibility_skill ON skill_compatibility(skill_id, is_compatible);
CREATE INDEX idx_skill_entitlements_robot ON skill_entitlements(user_id, robot_id);
CREATE INDEX idx_device_commands_robot_created ON device_commands(user_id, robot_id, created_at DESC);
