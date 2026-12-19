import sqlite3 from "sqlite3";

const SCHEMA_VERSION = 1;
const database = new sqlite3.Database("university.db");

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    database.run(sql, params, function (error) {
      if (error) reject(error);
      else resolve(this);
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    database.get(sql, params, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    database.all(sql, params, (error, rows) => {
      if (error) reject(error);
      else resolve(rows);
    });
  });

const exec = (sql) =>
  new Promise((resolve, reject) => {
    database.exec(sql, (error) => {
      if (error) reject(error);
      else resolve();
    });
  });

const close = () =>
  new Promise((resolve, reject) => {
    database.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

const tableNames = [
  "buildings",
  "departments",
  "professors",
  "students",
  "courses",
];

const createSchema = `
  CREATE TABLE buildings (
    building_id INTEGER PRIMARY KEY,
    building_code TEXT NOT NULL UNIQUE
      CHECK (building_code = trim(building_code) AND length(building_code) BETWEEN 1 AND 20),
    building_name TEXT NOT NULL UNIQUE
      CHECK (building_name = trim(building_name) AND length(building_name) BETWEEN 1 AND 100),
    address TEXT
      CHECK (address IS NULL OR (address = trim(address) AND length(address) BETWEEN 1 AND 200)),
    floors INTEGER
      CHECK (floors IS NULL OR (typeof(floors) = 'integer' AND floors > 0))
  );

  CREATE TABLE departments (
    department_id INTEGER PRIMARY KEY,
    department_code TEXT NOT NULL UNIQUE
      CHECK (department_code = trim(department_code) AND length(department_code) BETWEEN 1 AND 20),
    department_name TEXT NOT NULL UNIQUE
      CHECK (department_name = trim(department_name) AND length(department_name) BETWEEN 1 AND 100),
    building_id INTEGER NOT NULL,
    office_room TEXT
      CHECK (office_room IS NULL OR (office_room = trim(office_room) AND length(office_room) BETWEEN 1 AND 30)),
    FOREIGN KEY (building_id) REFERENCES buildings(building_id)
      ON UPDATE CASCADE ON DELETE RESTRICT
  );

  CREATE TABLE professors (
    professor_id INTEGER PRIMARY KEY,
    professor_no TEXT NOT NULL UNIQUE
      CHECK (professor_no = trim(professor_no) AND length(professor_no) BETWEEN 1 AND 20),
    professor_name TEXT NOT NULL
      CHECK (professor_name = trim(professor_name) AND length(professor_name) BETWEEN 1 AND 100),
    email TEXT UNIQUE
      CHECK (email IS NULL OR (email = trim(email) AND length(email) BETWEEN 3 AND 254
        AND instr(email, '@') > 1 AND instr(email, '@') < length(email))),
    department_id INTEGER NOT NULL,
    UNIQUE (professor_id, department_id),
    FOREIGN KEY (department_id) REFERENCES departments(department_id)
      ON UPDATE CASCADE ON DELETE RESTRICT
  );

  CREATE TABLE students (
    student_id INTEGER PRIMARY KEY,
    student_no TEXT NOT NULL UNIQUE
      CHECK (student_no = trim(student_no) AND length(student_no) BETWEEN 1 AND 20),
    student_name TEXT NOT NULL
      CHECK (student_name = trim(student_name) AND length(student_name) BETWEEN 1 AND 100),
    email TEXT UNIQUE
      CHECK (email IS NULL OR (email = trim(email) AND length(email) BETWEEN 3 AND 254
        AND instr(email, '@') > 1 AND instr(email, '@') < length(email))),
    admission_year INTEGER NOT NULL
      CHECK (typeof(admission_year) = 'integer' AND admission_year BETWEEN 1900 AND 2100),
    department_id INTEGER NOT NULL,
    FOREIGN KEY (department_id) REFERENCES departments(department_id)
      ON UPDATE CASCADE ON DELETE RESTRICT
  );

  CREATE TABLE courses (
    course_id INTEGER PRIMARY KEY,
    course_code TEXT NOT NULL UNIQUE
      CHECK (course_code = trim(course_code) AND length(course_code) BETWEEN 1 AND 20),
    course_name TEXT NOT NULL
      CHECK (course_name = trim(course_name) AND length(course_name) BETWEEN 1 AND 100),
    credits REAL NOT NULL
      CHECK (typeof(credits) IN ('integer', 'real') AND credits > 0 AND credits <= 30),
    department_id INTEGER NOT NULL,
    professor_id INTEGER NOT NULL,
    FOREIGN KEY (department_id) REFERENCES departments(department_id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (professor_id, department_id)
      REFERENCES professors(professor_id, department_id)
      ON UPDATE CASCADE ON DELETE RESTRICT
  );

  CREATE INDEX idx_departments_building_id ON departments(building_id);
  CREATE INDEX idx_professors_department_id ON professors(department_id);
  CREATE INDEX idx_students_department_id ON students(department_id);
  CREATE INDEX idx_courses_department_id ON courses(department_id);
  CREATE INDEX idx_courses_professor_id ON courses(professor_id);
`;

const initialize = async () => {
  await exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");

  const { user_version: version } = await get("PRAGMA user_version");
  if (version > SCHEMA_VERSION) {
    throw new Error(
      `university.db schema version ${version} is newer than supported version ${SCHEMA_VERSION}.`,
    );
  }

  const existingTables = await all(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  );
  const existingNames = new Set(existingTables.map(({ name }) => name));

  if (version === SCHEMA_VERSION) {
    const missingTables = tableNames.filter((name) => !existingNames.has(name));
    if (missingTables.length > 0) {
      throw new Error(`Schema is incomplete; missing tables: ${missingTables.join(", ")}.`);
    }
    return;
  }

  for (const name of tableNames) {
    if (!existingNames.has(name)) continue;
    const { count } = await get(`SELECT count(*) AS count FROM "${name}"`);
    if (count > 0) {
      throw new Error(
        `Cannot migrate unversioned table "${name}" because it contains data. Back it up and migrate it explicitly.`,
      );
    }
  }

  await run("BEGIN IMMEDIATE");
  try {
    for (const name of [...tableNames].reverse()) {
      if (existingNames.has(name)) await exec(`DROP TABLE "${name}"`);
    }
    await exec(createSchema);
    await exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    await run("COMMIT");
  } catch (error) {
    await run("ROLLBACK");
    throw error;
  }
};

try {
  await initialize();
  console.log("University schema is ready in university.db.");
} finally {
  await close();
}
