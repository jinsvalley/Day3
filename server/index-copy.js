const http = require("node:http");

//const port = 3000;

const server = http.createServer((req, res) => {
//  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Hello!!!");
});

//server.listen(port, "127.0.0.1", () => {
server.listen(3000, "127.0.0.1", () => {
  console.log("HTTP Server 실행");
});
