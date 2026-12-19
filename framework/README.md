# 시사IT대학교 커뮤니티

Next.js App Router 프런트엔드와 NestJS + SQLite API로 구성된 학생 커뮤니티입니다. 학과 탐색과 게시글 열람은 공개되어 있으며, 게시글 작성·수정·삭제는 로그인한 작성자만 할 수 있습니다.

## 실행

필요 조건: Node.js 20 이상, npm.

터미널 1:

```powershell
cd framework\server
npm install
$env:JWT_SECRET = "로컬-개발용-충분히-긴-비밀키"
npm run start:dev
```

터미널 2:

```powershell
cd framework\front
npm install
npm run dev
```

웹은 `http://localhost:3000`, API는 `http://localhost:3001/api`에서 실행됩니다. 프런트엔드의 `/api` 요청은 Next.js 개발 프록시가 API 서버로 전달하므로 브라우저에서 별도 API 주소를 설정하지 않아도 됩니다. 서버는 첫 실행 시 `framework\server\data\sisa.sqlite`와 스키마를 생성하고 예시 학과를 추가합니다. 다른 DB 위치와 API 포트는 `DATABASE_PATH`, `PORT` 환경 변수로 설정할 수 있습니다. 배포 환경에서는 반드시 고유한 `JWT_SECRET`을 설정하세요.

## 주요 API

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/departments`
- `GET /api/posts`, `GET /api/posts/:id`
- `POST /api/posts`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id` (Bearer JWT 필요; 본인 글만 수정/삭제)
- `GET /api/health`

회원 비밀번호는 bcrypt 해시로만 저장하며 인증 응답에는 비밀번호를 포함하지 않습니다.
