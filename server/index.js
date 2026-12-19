const http = require("node:http");

const port = 3000;
const routes = new Map([
  ["/coffee", "맛있는 커피"],
  ["/chicken", "바삭한 치킨"],
  ["/ chicken", "바삭한 치킨"],
  ["/bake", "꿀맛 빵"],
]);

const server = http.createServer((req, res) => {
  if (req.method !== "GET") {
    res.writeHead(405, {
      Allow: "GET",
      "Content-Type": "text/plain; charset=utf-8",
    });
    res.end("Method Not Allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  const message = routes.get(pathname);
  if (message === undefined) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  res.end(message);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`HTTP server listening at http://127.0.0.1:${port}`);
});