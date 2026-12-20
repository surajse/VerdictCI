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
  { name: "API health", url: `${apiBase}/api/v1/health`, contentType: "application/json" },
  {
    name: "API badge SVG",
    url: `${apiBase}/api/v1/public/badge/verdictci.svg`,
    contentType: "image/svg+xml",
  },
  { name: "Site homepage", url: `${siteBase}/`, contentType: "text/html" },
  { name: "Site llms.txt", url: `${siteBase}/llms.txt`, contentType: "text/plain" },
];

let failed = false;
for (const check of checks) {
  try {
    const res = await fetch(check.url, { method: "GET" });
    const ct = res.headers.get("content-type") ?? "";
    if (res.status !== 200) {
      process.stderr.write(`FAIL ${check.name}: ${check.url} -> HTTP ${res.status}\n`);
      failed = true;
    } else if (!ct.toLowerCase().includes(check.contentType)) {
      process.stderr.write(`FAIL ${check.name}: ${check.url} -> unexpected content-type '${ct}'\n`);
      failed = true;
    } else {
      process.stdout.write(`PASS ${check.name}: ${check.url} -> HTTP 200 (${ct})\n`);
    }
  } catch (err) {
    process.stderr.write(
      `FAIL ${check.name}: ${check.url} -> ${err instanceof Error ? err.message : "fetch error"}\n`,
    );
    failed = true;
  }
}

process.exit(failed ? 1 : 0);
