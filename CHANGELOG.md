# Changelog

All notable changes to VerdictCI will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Phase 12 Launch Prep (`P12-T1`, `P12-T2`)**: Product README, `.gitignore` cleanup for `tsbuildinfo`/`.astro`, `workflow_dispatch` `dry_run` flag and tarball verification in `.github/workflows/release.yml`, and branch-protection documentation (`verify` job required, branches up to date).

## [1.0.0] — Target Release (Pre-Tag Consolidation)

### Core Engine & CLI (`P2`, `P3`, `P11`, `B1`)
- `@verdictci/scanner`: Recursive directory scanner with `.gitignore` support, resource limits (`maxFiles`, `maxFileBytes`, `maxDepth`), symlink guard, lockfile/manifest parsers (`package.json`, `requirements.txt`, `pyproject.toml`), Levenshtein typosquatting detector, SSRF-allowlisted npm/PyPI registry verifier, deterministic OWASP Agentic/secret/SSRF/policy-tamper rules, manifest-derived CycloneDX 1.6 SBOM generator, and Ed25519 receipt signer/verifier.
- `@verdictci/cli`: Publishable `tsup` ESM CLI (`verdictci check | sbom | verify`) with `AI_AGENT`/`--json` mode and fail-closed 5-state verdicts (`PASS`, `PASS_WITH_EVIDENCE`, `WARN`, `BLOCK`, `ERROR`, `INCOMPLETE`).
- `@verdictci/mcp`: Official `@modelcontextprotocol/sdk` `stdio` server with Zod-validated tools (`verify_package`, `scan_diff`, `generate_sbom`).
- Reusable GitHub Action (`action.yml`) resolving the CLI via `${GITHUB_ACTION_PATH}` with real verdict exit codes and sticky-comment PR marker.

### Platform & Infrastructure (`P0`, `P1`, `P4`–`P10`, `GAP-05`)
- `@verdictci/db`: Drizzle ORM 0.45.x schema, tenant-isolation helpers, and `findApiKeyByHash`.
- `@verdictci/api`: Hono Cloudflare Worker API with `/api/v1/health`, DB-backed hashed API key lookup, tenant-scoped `POST /api/v1/scans`, XSS-safe SVG badge endpoint, and DNT/GPC telemetry helper.
- `@verdictci/billing`: Dodo Payments plan catalog (20-year / 240-month `subscription_period`, zero GPL-3.0 `BillingSDK`), HMAC-SHA256 webhook verifier, and 7-day `past_due` grace helpers.
- `@verdictci/worker`: Compiled `tsup` ESM worker (`dist/index.js`) with HTTP `/health` server, rootless Docker/Compose config, CISA KEV `purl` matcher, and OpenVEX v0.2.0 generator.
- `@verdictci/web`: Next.js 15 dashboard scaffold (`/`, `/app`, `/app/repos/[id]`, `/app/billing`, `/v/[id]`) with Tailwind v4 OKLCH tokens.
- `@verdictci/site`: Astro static marketing site workspace (`/`, `/pricing`, `/compare/*`, `/llms.txt`, `/llms-full.txt`).
- Governance & Licensing: Full official Apache License 2.0 root `LICENSE`, separate `ee/LICENSE.enterprise` commercial boundary, Antigravity safety/format/stop hooks, and `scripts/license-check.mjs` + `scripts/verify-tarballs.mjs`.
