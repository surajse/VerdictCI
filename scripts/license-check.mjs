#!/usr/bin/env node
/**
 * Deterministic Apache 2.0 License Hygiene Gate.
 * Fails (exit 1) if any GPL-3.0 / BillingSDK dependency is found in root or core workspaces.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BANNED_PACKAGES = ["billingsdk", "@billingsdk"];
const BANNED_LICENSES = [/\bGPL-3\.0\b/i, /\bAGPL-3\.0\b/i];

const violations = [];

function checkPackageJson(filePath) {
  if (!fs.existsSync(filePath)) return;
  const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const pkg = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const deps = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
    ...(pkg.optionalDependencies || {}),
    ...(pkg.peerDependencies || {}),
  };
  for (const name of Object.keys(deps)) {
    const lower = name.toLowerCase();
    if (BANNED_PACKAGES.some((b) => lower.includes(b))) {
      violations.push(`${rel}: banned package '${name}' detected.`);
    }
  }
  if (typeof pkg.license === "string" && BANNED_LICENSES.some((re) => re.test(pkg.license))) {
    violations.push(`${rel}: banned license '${pkg.license}' detected.`);
  }
}

function scanWorkspaceGroup(groupDir) {
  const full = path.join(ROOT, groupDir);
  if (!fs.existsSync(full)) return;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      checkPackageJson(path.join(full, entry.name, "package.json"));
    }
  }
}

checkPackageJson(path.join(ROOT, "package.json"));
scanWorkspaceGroup("apps");
scanWorkspaceGroup("packages");

const lockPath = path.join(ROOT, "pnpm-lock.yaml");
if (fs.existsSync(lockPath)) {
  const lockText = fs.readFileSync(lockPath, "utf8");
  for (const banned of BANNED_PACKAGES) {
    if (lockText.toLowerCase().includes(banned)) {
      violations.push(`pnpm-lock.yaml: banned package reference '${banned}' detected.`);
    }
  }
}

if (violations.length > 0) {
  process.stderr.write(`License hygiene check FAILED:\n- ${violations.join("\n- ")}\n`);
  process.exit(1);
}

process.stdout.write("License hygiene check PASSED: zero GPL-3.0 or BillingSDK dependencies.\n");
