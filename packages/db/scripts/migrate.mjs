#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

if (!databaseUrl) {
  process.stderr.write("ERROR: DATABASE_URL is required to run migrations.\n");
  process.exit(1);
}

if (databaseUrl.includes("localhost") && process.env.FORCE !== "1") {
  process.stderr.write(
    "REFUSED: DATABASE_URL points to localhost. Set FORCE=1 to override intentionally.\n",
  );
  process.exit(1);
}

const pnpmBin = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const res = spawnSync(pnpmBin, ["exec", "drizzle-kit", "push"], {
  stdio: "inherit",
  env: process.env,
  shell: process.platform === "win32",
});

process.exit(res.status ?? 1);
