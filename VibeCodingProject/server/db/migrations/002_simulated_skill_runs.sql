CREATE TABLE device_commands_next (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  robot_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  command_type TEXT NOT NULL CHECK (command_type IN ('install', 'activate', 'deactivate', 'settings', 'run')),
  payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed')),
  simulator_only INTEGER NOT NULL DEFAULT 1 CHECK (simulator_only = 1),
  created_at TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  FOREIGN KEY (user_id, robot_id, skill_id)
    REFERENCES robot_skills(user_id, robot_id, skill_id) ON DELETE CASCADE
);

INSERT INTO device_commands_next (
  id, user_id, robot_id, skill_id, command_type, payload_json,
  status, simulator_only, created_at, completed_at
)
SELECT
  id, user_id, robot_id, skill_id, command_type, payload_json,
  status, simulator_only, created_at, completed_at
FROM device_commands;

DROP TABLE device_commands;
ALTER TABLE device_commands_next RENAME TO device_commands;

CREATE INDEX idx_device_commands_robot_created ON device_commands(user_id, robot_id, created_at DESC);
