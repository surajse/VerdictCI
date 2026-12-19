#!/usr/bin/env node
import { spawnSync } from "node:child_process";
/**
 * Google Antigravity 2 PostToolUse Auto-Formatter.
 * Runs Biome silently on edited JS/TS/JSON/CSS files and always exits 0.
 */
import fs from "node:fs";
import path from "node:path";

const FORMATTABLE = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css"]);

try {
  const raw = fs.readFileSync(0, "utf8").trim();
  if (!raw) process.exit(0);
  const event = JSON.parse(raw);
  const input = event.tool_input || event.input || {};
  const filePath = String(input.file_path || input.path || input.target_file || "");

  if (
    filePath &&
    fs.existsSync(filePath) &&
    FORMATTABLE.has(path.extname(filePath).toLowerCase())
  ) {
    spawnSync("npx", ["--no-install", "biome", "check", "--write", filePath], {
      stdio: "ignore",
      timeout: 15000,
      shell: process.platform === "win32",
    });
  }
} catch {
  // Silent best-effort formatter; never block tool completion
}
process.exit(0);
