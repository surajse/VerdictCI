#!/usr/bin/env node
/**
 * Post-deploy smoke test against live or staging VerdictCI URLs.
 * Usage: API_BASE_URL=https://api.verdictci.com SITE_BASE_URL=https://verdictci.com node scripts/smoke.mjs
 */
const apiBase = (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
const siteBase = (process.env.SITE_BASE_URL ?? "").replace(/\/$/, "");

if (!apiBase || !siteBase) {
  process.stderr.write("ERROR: API_BASE_URL and SITE_BASE_URL are required.\n");
  process.exit(1);
}

const checks = [
  { name: "API health", url: `${apiBase}/api/v1/health` },
  { name: "Site homepage", url: `${siteBase}/` },
  { name: "Site llms.txt", url: `${siteBase}/llms.txt` },
];

let failed = false;
for (const check of checks) {
  try {
    const res = await fetch(check.url, { method: "GET" });
    if (res.status !== 200) {
      process.stderr.write(`FAIL ${check.name}: ${check.url} -> HTTP ${res.status}\n`);
      failed = true;
    } else {
      process.stdout.write(`PASS ${check.name}: ${check.url} -> HTTP 200\n`);
    }
  } catch (err) {
    process.stderr.write(
      `FAIL ${check.name}: ${check.url} -> ${err instanceof Error ? err.message : "fetch error"}\n`,
    );
    failed = true;
  }
}

process.exit(failed ? 1 : 0);
