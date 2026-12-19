#!/usr/bin/env node
/**
 * Google Antigravity 2 PreToolUse Safety Gate (Fail-Closed).
 * Contract: ALWAYS exit 0. Print {"decision":"deny","reason":"..."} to block, or {} to allow.
 */
import fs from "node:fs";

function deny(reason) {
  process.stdout.write(`${JSON.stringify({ decision: "deny", reason })}\n`);
  process.exit(0);
}

function allow() {
  process.stdout.write("{}\n");
  process.exit(0);
}

try {
  const raw = fs.readFileSync(0, "utf8").trim();
  if (!raw) allow();
  const event = JSON.parse(raw);
  const tool = String(event.tool_name || event.tool || "");
  const input = event.tool_input || event.input || {};
  const cmd = String(input.command || input.cmd || "");
  const filePath = String(input.file_path || input.path || input.target_file || "");
  const content = String(input.content || input.code_content || input.new_str || "");

  // 1. Block destructive shell commands & direct main pushes
  if (tool.includes("command") || cmd) {
    const blockedPatterns = [
      { re: /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f/i, msg: "Blocked destructive 'rm -rf' command." },
      {
        re: /\bgit\s+push\b[^\n]*\b(main|master)\b/i,
        msg: "Direct push to main/master is blocked. Use a feature branch.",
      },
      {
        re: /\bgit\s+push\b[^\n]*(--force|-f)\b/i,
        msg: "Force push is blocked by VerdictCI safety-gate.",
      },
      {
        re: /\b(cat|less|more|head|tail|grep|sed|awk|printenv|env)\b[^\n]*\.env\b/i,
        msg: "Reading .env secrets via shell is blocked.",
      },
      {
        re: /\bnpm\s+(install|i)\b/i,
        msg: "Use pnpm (not npm install) after verifying package existence.",
      },
      {
        re: /billingsdk/i,
        msg: "GPL-3.0 BillingSDK is banned in Apache 2.0 core. Use official MIT dodopayments SDK.",
      },
    ];
    for (const { re, msg } of blockedPatterns) {
      if (re.test(cmd)) deny(msg);
    }
  }

  // 2. Block editing/reading .env files or weakening tests/invariants/
  if (filePath) {
    const normalized = filePath.replace(/\\/g, "/");
    if (/(^|\/)\.env($|\.(?!example$))/.test(normalized)) {
      deny("Access or edits to real .env files are blocked. Use .env.example instead.");
    }
    if (
      normalized.includes("tests/invariants/") &&
      (tool.includes("edit") || tool.includes("write"))
    ) {
      // Allow creating brand-new invariant tests only if file does not already exist
      if (fs.existsSync(filePath)) {
        deny("Modifying existing tests/invariants/ files is blocked to prevent test weakening.");
      }
    }
  }

  // 3. Block hardcoded live secrets or GPL-3.0 BillingSDK imports in file writes
  if (content) {
    const secretPatterns = [
      { re: /dodo_live_[A-Za-z0-9_]{12,}/, msg: "Hardcoded Dodo Payments live key detected." },
      { re: /sk_live_[A-Za-z0-9_]{12,}/, msg: "Hardcoded live secret key detected." },
      { re: /ghp_[A-Za-z0-9]{20,}/, msg: "Hardcoded GitHub PAT detected." },
      {
        re: /postgres(ql)?:\/\/[^:\s]+:[^@\s]+@[^\s]*neon\.tech/i,
        msg: "Hardcoded Neon Postgres credential detected.",
      },
      {
        re: /from\s+['"]billingsdk/i,
        msg: "GPL-3.0 BillingSDK import is banned in Apache 2.0 core.",
      },
    ];
    for (const { re, msg } of secretPatterns) {
      if (re.test(content)) deny(msg);
    }
  }

  allow();
} catch (err) {
  // Fail-closed: always exit 0 with deny on unexpected parse/runtime errors
  deny(`safety-gate fail-closed error: ${err?.message || "unknown error"}`);
}
