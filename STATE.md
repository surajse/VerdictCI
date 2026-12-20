# VerdictCI Autonomous Build State Ledger (`STATE.md`)

> **How this works**: Whenever you type **`continue`** in Google Antigravity 2, the `continue-engine` skill reads this file, executes the **Active Next Task**, runs all deterministic verification gates, fixes bugs without weakening tests, commits to the feature branch, writes the next pre-engineered prompt below, and pauses cleanly.
>
> **Context Hygiene Rule**: Open a **fresh Antigravity chat** at every Phase boundary (`P0 -> P1 -> P2 ...`) and simply type **`continue`**.

---

## Active Next Task
- **Current Phase**: Phase 5 — Genuine MCP Server (v2.0 Blueprint Alignment)
- **Next Task ID**: `B1-T4` (fixes **GAP-04**)
- **Status**: `NOT STARTED`
- **Target Branch**: `feat/b1-fail-closed-verdicts`
- **Active MCPs Required**: None (`context7` optional)
- **Last Completed**: `B1-T3` (GAP-03) — **`LOCAL-VERIFIED`** (`348fcdc`: Biome 0, Build 4/4, Typecheck 8/8, License 0, Tarballs 3/3, Vitest 22/22 files, 57/57 tests)

### Active Next Prompt (Auto-Executed When You Say `continue`)
```text
Execute Task B1-T4 (GAP-04) from STATE.md and docs/BUILD-PLAN.md:
1. Stay on feature branch `feat/b1-fail-closed-verdicts`.
2. Install `@modelcontextprotocol/sdk` and `zod` in `packages/mcp-server` and implement a real stdio MCP server (`packages/mcp-server/src/server.ts`) registering `verify_package`, `scan_diff`, and `generate_sbom` with validated schemas.
3. Add a `bin` entry pointing to `./dist/server.js` and build via `tsup`.
4. Add an integration test verifying the MCP server module exports and registers tools cleanly.
5. Run `pnpm biome check .`, `pnpm build`, `pnpm typecheck`, `pnpm license:check`, and `AI_AGENT=antigravity pnpm test`.
6. Commit on the feature branch, update STATE.md (status: LOCAL-VERIFIED), write the next single bounded task prompt (`B1-T5` / GAP-06: compiled worker + real healthcheck), and pause for `continue`.
```

---

## Phase-by-Phase, Feature-by-Feature, Version-by-Version Ledger

### Phase 0 — Monorepo, Antigravity 2 Hooks & CI Harness (`v0.1.0-alpha`)
*Active MCPs: `context7`, `github`*
- [x] **P0-T1**: Wire absolute paths in `.agents/hooks.json`, initialize pnpm + Turborepo + Biome + Vitest + invariant hook tests. *(Branch: `feat/p0-monorepo-harness`, Commit: `1d21e29`)*
- [x] **P0-T2**: Create `.github/workflows/ci.yml` (Biome, TypeScript, Vitest, license check ensuring zero GPL-3.0 dependencies) and root workspace scripts. *(Branch: `feat/p0-monorepo-harness`, Commit: `dedd95d`)*

### Phase 1 — Core Database Schema, Auth & Edge API Skeleton (`v0.1.0`)
*Enable MCPs: `neon`, `cloudflare` (Open fresh chat at Phase boundary)*
- [x] **P1-T1**: Initialize `packages/db` with Drizzle ORM 0.45.x using `packages/db/src/schema.ts` and add tenant-isolation invariant tests. *(Branch: `feat/p1-db-auth-api`, Commit: `3e12728`)*
- [x] **P1-T2**: Scaffold `apps/api` (Hono 4/5 on Cloudflare Workers + Hyperdrive) with Better Auth config, `/api/v1/health`, and signed API key middleware. *(Branch: `feat/p1-db-auth-api`, Commit: `d1111bf`)*

### Phase 2 — Deterministic Scanner Engine & Slopsquatting Firewall (`v0.2.0`)
*Active MCPs: `context7`, `github`, `serena`*
- [x] **P2-T1**: Build `packages/scanner` lockfile parsers (`package.json`, `requirements.txt`, `pyproject.toml`) + npm/PyPI slopsquatting verifier (existence, Levenshtein typosquat, allowlist). *(Branch: `feat/p2-scanner-core`, Commit: `a4c2388`)*
- [x] **P2-T2**: Implement deterministic static rules for `VCI-ASI01`, `VCI-SEC01`, `VCI-SSRF01`, and `POLICY_TAMPER_DETECTED`. *(Branch: `feat/p2-scanner-core`, Commit: `dc7b972`)*
- [x] **P2-T3**: Build CycloneDX 1.6 SBOM + AIBOM generator, RFC 8785 canonical JSON serializer, and Ed25519 receipt signer (`packages/scanner/src/sbom.ts`). *(Branch: `feat/p2-scanner-core`, Commit: `aba840a`)*

### Phase 3 — Open-Source CLI (`npx verdictci`) & Agent MCP Server (`@verdictci/mcp`) (`v0.3.0`)
*Active MCPs: `context7`, `github`*
- [x] **P3-T1**: Build `packages/cli` (`verdictci check`, `verdictci sbom`, `verdictci verify`) with `AI_AGENT` JSON mode. *(Branch: `feat/p3-cli-mcp`, Commit: `1f4f619`)*
- [x] **P3-T2**: Build `packages/mcp-server` (`@verdictci/mcp`) exposing `verify_package`, `scan_diff`, and `generate_sbom` tools with hardcoded registry domain allowlist and zero SSRF surface. *(Branch: `feat/p3-cli-mcp`, Commit: `0cf4e0d`)*
- [x] **P3-T3**: Create reusable GitHub Action (`action.yml`) with single sticky-comment PR pattern and GitHub Check Run annotations. *(Branch: `feat/p3-cli-mcp`, Commit: `ace8c86`)*

### Phase 4 — Premium Minimalist Web Dashboard (`apps/web`) (`v0.4.0`)
*Enable MCPs: `stitch`, `shadcn`, `playwright`, `chrome-devtools`*
- [x] **P4-T1**: Scaffold `apps/web` (Next.js + Tailwind v4 + `globals.css` OKLCH tokens per `DESIGN.md`). *(Branch: `feat/p4-web-dashboard`, Commit: `4b2700a`)*
- [x] **P4-T2**: Build `/app` Risk Inbox, `/app/repos/[id]` scan history, Top-3 Fix-First Triage Queue with 1-click "Copy Fix Prompt for Antigravity". *(Branch: `feat/p4-web-dashboard`, Commit: `87fe712`)*
- [x] **P4-T3**: Build public cryptographic receipt page `/v/[id]` and embeddable SVG badge endpoint `/api/v1/public/badge/[org].svg`. *(Branch: `feat/p4-web-dashboard`, Commit: `445f3a5`)*

### Phase 5 — Dodo Payments Monetization, Metering & Entitlements (`v0.5.0`)
*Enable MCPs: `dodopayments`, `upstash`, `resend`*
- [x] **P5-T1**: Implement `packages/billing` (strictly NO GPL-3.0 `BillingSDK`), configuring 20-year `subscription_period` for Pro ($29/mo) & Team ($149/mo). *(Branch: `feat/p5-dodo-billing`, Commit: `b90b61d`)*
- [x] **P5-T2**: Build idempotent Dodo webhook verifier (constant-time HMAC-SHA256) and 7-day `past_due` grace logic. *(Branch: `feat/p5-dodo-billing`, Commit: `b8e2591`)*
- [x] **P5-T3**: Build `/app/billing` plan management + Dodo Customer Portal & spend cap guidance. *(Branch: `feat/p5-dodo-billing`, Commit: `e9c58eb`)*

### Phase 6 — EU CRA Watchtower, VEX & Hostinger KVM 2 Worker Bridge (`v0.6.0`)
*Enable MCPs: `hostinger`, `cloudflare`, `upstash`, `resend`*
- [x] **P6-T1**: Build `apps/worker` (rootless Docker container for Hostinger KVM 2) EU CRA Watchtower `purl` -> CVE matcher and 24h ENISA alert builder. *(Branch: `feat/p6-cra-hostinger`, Commit: `6a2d66d`)*
- [x] **P6-T2**: Build OpenVEX document generator and R2 retention tier helpers (7d / 1y / 5y / 10y). *(Branch: `feat/p6-cra-hostinger`, Commit: `a604c55`)*
- [x] **P6-T3**: Add Hostinger KVM 2 rootless `docker-compose.yml` with healthcheck and restart policy. *(Branch: `feat/p6-cra-hostinger`, Commit: `18a2710`)*

### Phase 7 — Astro 7.5 Marketing Site, SEO/GEO & Launch Blog (`v0.7.0`)
*Enable MCPs: `cloudflare`, `gsc`, `analytics-mcp`, `firecrawl`*
- [x] **P7-T1**: Scaffold `apps/site` (`index.astro`, `pricing.astro`, `llms.txt`, `llms-full.txt`) + SEO/GEO invariant test. *(Branch: `feat/p7-astro-seo`, Commit: `3a41d7d`)*
- [x] **P7-T2**: Add 3 comparison hub pages (`/compare/verdictci-vs-snyk`, `-semgrep`, `-coderabbit`). *(Branch: `feat/p7-astro-seo`, Commit: `36cb0ee`)*

### Phase 8 — Observability, First-Party PostHog Proxy & Security Hardening (`v0.8.0`)
*Enable MCPs: `sentry`, `posthog`, `playwright`*
- [x] **P8-T1**: Add DNT/GDPR-aware telemetry helper (`apps/api/src/telemetry.ts`) honoring `DNT: 1` and `Sec-GPC: 1`. *(Branch: `feat/p8-observability-hardening`, Commit: `afc9a30`)*
- [x] **P8-T2**: Run adversarial red-team test suite (SSRF, webhook tamper, tenant cross-access, policy tamper). *(Branch: `feat/p8-observability-hardening`, Commit: `ea6f336`)*

### Phase 9 — Automated 75-Second Demo Video Pipeline (`v0.9.0`)
*Enable MCPs: `playwright`*
- [x] **P9-T1**: Scaffold `video/storyboard.json` and `video/README.md` for the 75-second demo pipeline. *(Branch: `feat/p9-demo-video`, Commit: `597dafc`)*

### Phase 10 — Public Launch, npm Provenance & Enterprise `/ee/` Readiness (`v1.0.0`)
*Active MCPs: `github`, `cloudflare`, `dodopayments`, `gsc`*
- [x] **P10-T1**: Add `.github/workflows/release.yml` for SLSA Level 3 `--provenance` npm publishing of `@verdictci/cli` and `@verdictci/mcp`. *(Branch: `feat/p10-v1-launch`, Commit: `6cbcdaf`)*
- [x] **P10-T2**: Scaffold `ee/` commercial boundary (`ee/README.md`, `ee/docker-compose.enterprise.yml`) under `ee/LICENSE.enterprise`. *(Branch: `feat/p10-v1-launch`, Commit: `e86ad2a`)*

### Phase 11 — Real CLI, MCP Server & Action Hardening (`v2.0.0`)
*Active MCPs: `context7`, `github`*
- [x] **P11-T1**: Recursive directory scan in `@verdictci/scanner` & `@verdictci/cli`, publishable `tsup` ESM `dist/` builds, and E2E invariant test (`tests/invariants/cli-directory-scan.test.ts`). *(Branch: `feat/p11-real-cli-mcp-action`, Commit: `da232ff`)*
- [x] **P11-T2**: Buildable `@verdictci/mcp` `dist/`, real `action.yml` verdict (no hardcoded PASS), and Tailwind v4 + `tw-animate-css` in `apps/web` for green `pnpm build` (4/4). *(Branch: `feat/p11-real-cli-mcp-action`, Commit: `31cd698`)*
