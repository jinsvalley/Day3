//csole.log("안녕하세요");

import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(405, { Allow: "GET" });
  res.end("Hello Node.js Server!");
});
server.listen(3000, "127.0.0.1", () => {
  console.log(`HTTP server listening at http://127.0.0.1:${port}`);
});