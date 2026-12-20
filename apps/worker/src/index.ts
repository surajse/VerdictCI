import { createServer } from "node:http";

export * from "./vex.js";
export * from "./watchtower.js";

export function createWorkerHealthServer() {
  return createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", service: "verdictci-worker", ready: true }));
      return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "NOT_FOUND" }));
  });
}

const isDirectRun =
  process.argv[1] && (process.argv[1].endsWith("index.js") || process.argv[1].endsWith("index.ts"));

if (isDirectRun) {
  const port = Number.parseInt(process.env.PORT ?? "8787", 10);
  const server = createWorkerHealthServer();
  server.listen(port, "0.0.0.0", () => {
    process.stdout.write(`verdictci-worker listening on :${port}\n`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
