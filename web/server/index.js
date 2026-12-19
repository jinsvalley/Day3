const express = require("express");

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.send("hellow world!");
});

app.post("/api/signup", (req, res) => {
  const { name, email, password } = req.body || {};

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

  res.status(201).json({ message: "회원가입 정보가 서버에 전달되었습니다." });
});

app.listen(port, () => {
  console.log(`Express server listening at http://localhost:${port}`);
});
