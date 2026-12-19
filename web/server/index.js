const crypto = require("node:crypto");
const express = require("express");
const path = require("node:path");
const { promisify } = require("node:util");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const port = process.env.PORT || 3001;
const databasePath = path.join(__dirname, "members.sqlite");
const scrypt = promisify(crypto.scrypt);
let database;

function openDatabase() {
  return new Promise((resolve, reject) => {
    database = new sqlite3.Database(databasePath, (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

function runDatabase(sql, parameters = []) {
  return new Promise((resolve, reject) => {
    database.run(sql, parameters, function (error) {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

async function initializeDatabase() {
  await openDatabase();
  await runDatabase(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    console.log(
      `[request] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`,
    );
  });

  next();
});

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.send("hellow world!");
});

app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body || {};

  console.log("[signup] received data:", {
    name: typeof name === "string" ? name : "[invalid or missing]",
    email: typeof email === "string" ? email : "[invalid or missing]",
    password: typeof password === "string" ? "[REDACTED]" : "[invalid or missing]",
  });

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 40) {
    return res.status(400).json({ error: "이름은 2~40자로 입력해 주세요." });
  }

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: "올바른 이메일 주소를 입력해 주세요." });
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "비밀번호는 8~128자로 입력해 주세요." });
  }

  try {
    const passwordHash = await hashPassword(password);
    await runDatabase(
      "INSERT INTO members (name, email, password_hash) VALUES (?, ?, ?)",
      [name.trim(), email.trim().toLowerCase(), passwordHash],
    );

    return res.status(201).json({ message: "회원가입 정보가 저장되었습니다." });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ error: "이미 가입된 이메일입니다." });
    }

    console.error("[signup] failed to save member:", error);
    return res.status(500).json({ error: "회원가입 정보를 저장하지 못했습니다." });
  }
});

initializeDatabase()
  .then(() => {
    app.listen(port, "127.0.0.1", () => {
      console.log(`Express server listening at http://localhost:${port}`);
      console.log(`SQLite database ready at ${databasePath}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize SQLite database:", error);
    if (database) {
      database.close((closeError) => {
        if (closeError) {
          console.error("Failed to close SQLite database:", closeError);
        }
        process.exitCode = 1;
      });
      return;
    }

    process.exitCode = 1;
  });
