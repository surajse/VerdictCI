#!/usr/bin/env node
import { spawnSync } from "node:child_process";
/**
 * Google Antigravity 2 Stop Verification Gate with 3-Retry Circuit Breaker.
 * Verifies TypeScript, Vitest, and STATE.md progression before allowing clean stop.
 * Contract: Exit 0 with {"decision":"continue","reason":"..."} to retry, or {} to stop/pause.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MAX_RETRIES = 3;
const RETRY_FILE = path.resolve(REPO_ROOT, ".agents/.stop-retry-count");

function emit(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
  process.exit(0);
}

function readRetries() {
  try {
    return Number.parseInt(fs.readFileSync(RETRY_FILE, "utf8").trim(), 10) || 0;
  } catch {
    return 0;
  }
}

function writeRetries(n) {
  try {
    fs.mkdirSync(path.dirname(RETRY_FILE), { recursive: true });
    fs.writeFileSync(RETRY_FILE, String(n), "utf8");
  } catch {
    // Ignore filesystem errors
  }
}

function resetRetries() {
  try {
    if (fs.existsSync(RETRY_FILE)) fs.unlinkSync(RETRY_FILE);
  } catch {
    // Ignore
  }
}

function runCheck(cmd, args, envExtra = {}) {
  const res = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    timeout: 60000,
    shell: process.platform === "win32",
    env: { ...process.env, ...envExtra },
  });
  return {
    ok: res.status === 0,
    output: `${res.stdout || ""}\n${res.stderr || ""}`.trim().slice(-1200),
  };
}

try {
  const pkgJsonPath = path.resolve(REPO_ROOT, "package.json");
  const failures = [];

  // Only run pnpm checks once package.json exists (post P0-T1 scaffold)
  if (fs.existsSync(pkgJsonPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
    const scripts = pkg.scripts || {};

    if (scripts.typecheck) {
      const tc = runCheck("pnpm", ["typecheck"]);
      if (!tc.ok) failures.push(`TypeScript check failed:\n${tc.output}`);
    }
    if (scripts.test) {
      const tst = runCheck("pnpm", ["test"], { AI_AGENT: "antigravity" });
      if (!tst.ok) failures.push(`Vitest suite failed:\n${tst.output}`);
    }
  }

  // Verify STATE.md exists and has an Active Next Prompt block
  const statePath = path.resolve(REPO_ROOT, "STATE.md");
  if (!fs.existsSync(statePath)) {
    failures.push("STATE.md is missing from repository root.");
  } else {
    const stateContent = fs.readFileSync(statePath, "utf8");
    if (!stateContent.includes("Active Next Prompt")) {
      failures.push("STATE.md must include an updated 'Active Next Prompt' block before pausing.");
    }
  }

  if (failures.length === 0) {
    resetRetries();
    emit({});
  }

  const retries = readRetries();
  if (retries >= MAX_RETRIES) {
    resetRetries();
    // Trip circuit breaker: return {} so Antigravity pauses cleanly for human inspection
    emit({});
  }

  writeRetries(retries + 1);
  emit({
    decision: "continue",
    reason: `[Attempt ${retries + 1}/${MAX_RETRIES}] Verification gate failed. Fix root cause without weakening tests/invariants/:\n\n${failures.join("\n\n")}`,
  });
} catch (err) {
  // Never infinite-loop on hook error; pause cleanly
  emit({});
}
