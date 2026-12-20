// Portfolio web server and contact-message storage. Requires Node.js 20 or newer.
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

function createPortfolioServer(options = {}) {
  const dataDirectory = options.dataDirectory || process.env.DATA_DIR || path.join(__dirname, "data");
  const messagesFile = path.join(dataDirectory, "messages.jsonl");
  const indexFile = path.join(__dirname, "index.html");

  function json(response, status, body) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(body));
  }

  return http.createServer(async (request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    if (request.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      try {
        const page = await fs.readFile(indexFile);
        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response.end(page);
      } catch {
        json(response, 500, { error: "The portfolio page is unavailable." });
      }
      return;
    }
    if (request.method === "GET" && pathname === "/api/status") {
      json(response, 200, { service: "portfolio-contact", ready: true });
      return;
    }
    if (request.method === "POST" && pathname === "/api/contact") {
      try {
        let body = "";
        for await (const chunk of request) {
          body += chunk.toString("utf8");
          if (Buffer.byteLength(body, "utf8") > 16000) {
            json(response, 413, { error: "The message is too long." });
            return;
          }
        }
        let input;
        try { input = JSON.parse(body); }
        catch { json(response, 400, { error: "Please check your message." }); return; }
        if (!input || typeof input !== "object") {
          json(response, 400, { error: "Please check your message." }); return;
        }
        const field = key => typeof input[key] === "string" ? input[key].trim() : "";
        const message = {
          receivedAt: new Date().toISOString(),
          name: field("name"), email: field("email"),
          subject: field("subject"), message: field("message")
        };
        if (!message.name || message.name.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email) || message.email.length > 254 ||
            !message.subject || message.subject.length > 150 ||
            !message.message || message.message.length > 3000) {
          json(response, 400, { error: "Please check all fields and your email address." }); return;
        }
        await fs.mkdir(dataDirectory, { recursive: true });
        await fs.appendFile(messagesFile, JSON.stringify(message) + "\n", "utf8");
        json(response, 201, { ok: true });
      } catch {
        if (!response.headersSent) json(response, 500, { error: "Your message could not be saved. Please try again." });
      }
      return;
    }
    json(response, 404, { error: "Page not found." });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  createPortfolioServer().listen(port, () => console.log("Portfolio listening on port " + port));
}
module.exports = { createPortfolioServer };
