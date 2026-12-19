# VerdictCI Autonomous Build State Ledger (`STATE.md`)

> **How this works**: Whenever you type **`continue`** in Google Antigravity 2, the `continue-engine` skill reads this file, executes the **Active Next Task**, runs all deterministic verification gates, fixes bugs without weakening tests, commits to the feature branch, writes the next pre-engineered prompt below, and pauses cleanly.
>
> **Context Hygiene Rule**: Open a **fresh Antigravity chat** at every Phase boundary (`P0 -> P1 -> P2 ...`) and simply type **`continue`**.

---

## Active Next Task
- **Current Phase**: Phase 1 — Core Database Schema, Auth & Edge API Skeleton (`v0.1.0`)
- **Next Task ID**: `P1-T1`
- **Target Branch**: `feat/p1-db-auth-api`
- **Active MCPs Required**: `context7`, `github`, `neon`, `cloudflare` *(Open a **fresh Antigravity chat** at this Phase 0 -> Phase 1 boundary and enable `neon` & `cloudflare` in `/mcp` before typing `continue`)*

### Active Next Prompt (Auto-Executed When You Say `continue`)
```text
Execute Task P1-T1 from STATE.md following .agents/skills/continue-engine/SKILL.md:
1. Create and switch to feature branch `feat/p1-db-auth-api` (branched from `feat/p0-monorepo-harness` or `main` after merging Phase 0).
2. Query `context7` MCP for Drizzle ORM 0.45.x schema/config APIs before writing any code (never use `1.0.0-rc.6`).
3. Initialize `packages/db` (`package.json`, `tsconfig.json`, `drizzle.config.ts`, `src/index.ts`) wrapping the existing `packages/db/src/schema.ts` and exporting typed db client helpers that require tenant `org_id` filtering on tenant-scoped queries.
4. Push the initial migration to the Neon dev branch via Neon MCP (or generate SQL migration cleanly if Neon MCP credentials are not yet configured).
5. Add tenant-isolation invariant tests in `tests/invariants/db-tenant-isolation.test.ts` verifying every tenant-scoped query helper enforces `org_id`.
6. Run `pnpm biome check --write .`, `pnpm typecheck`, `pnpm license:check`, and `AI_AGENT=antigravity pnpm test`.
7. Commit to branch `feat/p1-db-auth-api` as `feat(P1-T1): initialize packages/db with Drizzle schema and tenant isolation tests`, mark P1-T1 `[x]` in STATE.md, write the pre-engineered prompt for P1-T2, and pause for `continue`.
```

---

## Phase-by-Phase, Feature-by-Feature, Version-by-Version Ledger

### Phase 0 — Monorepo, Antigravity 2 Hooks & CI Harness (`v0.1.0-alpha`)
*Active MCPs: `context7`, `github`*
- [x] **P0-T1**: Wire absolute paths in `.agents/hooks.json`, initialize pnpm + Turborepo + Biome + Vitest + invariant hook tests. *(Branch: `feat/p0-monorepo-harness`, Commit: `1d21e29`)*
- [x] **P0-T2**: Create `.github/workflows/ci.yml` (Biome, TypeScript, Vitest, license check ensuring zero GPL-3.0 dependencies) and root workspace scripts. *(Branch: `feat/p0-monorepo-harness`, Commit: `dedd95d`)*

### Phase 1 — Core Database Schema, Auth & Edge API Skeleton (`v0.1.0`)
*Enable MCPs: `neon`, `cloudflare` (Open fresh chat at Phase boundary)*
- [ ] **P1-T1**: Initialize `packages/db` with Drizzle ORM 0.45.x using `packages/db/src/schema.ts`, push initial migration to Neon dev branch via Neon MCP, and add tenant-isolation invariant tests. *(Branch: `feat/p1-db-auth-api`)*
- [ ] **P1-T2**: Scaffold `apps/api` (Hono 4/5 on Cloudflare Workers + Hyperdrive) with Better Auth v1.7.30, GitHub OAuth, `/api/v1/health`, and signed API key middleware. *(Branch: `feat/p1-db-auth-api`)*

### Phase 2 — Deterministic Scanner Engine & Slopsquatting Firewall (`v0.2.0`)
*Active MCPs: `context7`, `github`, `serena`*
- [ ] **P2-T1**: Build `packages/scanner` lockfile parsers (`package-lock.json`, `pnpm-lock.yaml`, `requirements.txt`, `pyproject.toml`, `uv.lock`) + parallel npm/PyPI slopsquatting verifier (existence, age, Levenshtein typosquat, provenance). *(Branch: `feat/p2-scanner-core`)*
- [ ] **P2-T2**: Implement deterministic AST/regex rules for OWASP Agentic Top 10 (`VCI-ASI01` prompt-injected `.cursorrules`/`SKILL.md`), leaked secrets, missing Postgres RLS, and SSRF (`VCI-SSRF01`), plus `POLICY_TAMPER_DETECTED`. *(Branch: `feat/p2-scanner-core`)*
- [ ] **P2-T3**: Build CycloneDX 1.6 SBOM + AIBOM generator, RFC 8785 canonical JSON serializer, and Ed25519 receipt signer (`packages/scanner/src/sbom.ts`). *(Branch: `feat/p2-scanner-core`)*

### Phase 3 — Open-Source CLI (`npx verdictci`) & Agent MCP Server (`@verdictci/mcp`) (`v0.3.0`)
*Active MCPs: `context7`, `github`*
- [ ] **P3-T1**: Build `packages/cli` (`verdictci check`, `verdictci sbom`, `verdictci verify`, `verdictci login`) with TTY ANSI output, `AI_AGENT` JSON mode, `--explain-plain`, and anti-bypass stderr framing. *(Branch: `feat/p3-cli-mcp`)*
- [ ] **P3-T2**: Build `packages/mcp-server` (`@verdictci/mcp`) exposing `verify_package`, `scan_diff`, and `generate_sbom` tools with hardcoded registry domain allowlist and zero SSRF surface. *(Branch: `feat/p3-cli-mcp`)*
- [ ] **P3-T3**: Create reusable GitHub Action (`action.yml`) with single sticky-comment PR pattern and GitHub Check Run annotations. *(Branch: `feat/p3-cli-mcp`)*

### Phase 4 — Premium Minimalist Web Dashboard (`apps/web`) (`v0.4.0`)
*Enable MCPs: `stitch`, `shadcn`, `playwright`, `chrome-devtools`*
- [ ] **P4-T1**: Scaffold `apps/web` (Next.js 16.5.3 + Tailwind v4 + `globals.css` OKLCH tokens + source-owned shadcn/ui components per `DESIGN.md`). *(Branch: `feat/p4-web-dashboard`)*
- [ ] **P4-T2**: Build `/app` Risk Inbox, `/app/repos/[id]` scan history, Top-3 Fix-First Triage Queue with 1-click "Copy Fix Prompt for Antigravity", and `Cmd+K` palette. *(Branch: `feat/p4-web-dashboard`)*
- [ ] **P4-T3**: Build public cryptographic receipt page `/v/[id]` and embeddable SVG badge endpoint `/api/v1/public/badge/[org].svg`, verified via Playwright v1.66 screenshots. *(Branch: `feat/p4-web-dashboard`)*

### Phase 5 — Dodo Payments Monetization, Metering & Entitlements (`v0.5.0`)
*Enable MCPs: `dodopayments`, `upstash`, `resend`*
- [ ] **P5-T1**: Implement `packages/billing` using official MIT `dodopayments` v2.66.0 SDK + `@dodopayments/better-auth` (strictly NO GPL-3.0 `BillingSDK`), configuring 20-year `subscription_period` for Pro ($29/mo) & Team ($149/mo). *(Branch: `feat/p5-dodo-billing`)*
- [ ] **P5-T2**: Build idempotent `/api/webhooks/dodo` handler (`standardwebhooks`), Upstash Redis metered overage counters (`$0.01`/`$0.008`), 7-day `past_due` grace logic, and Resend transactional emails. *(Branch: `feat/p5-dodo-billing`)*
- [ ] **P5-T3**: Build `/app/billing` plan management + Dodo Customer Portal link + spend cap controls and run full test-mode webhook E2E tests. *(Branch: `feat/p5-dodo-billing`)*

### Phase 6 — EU CRA Watchtower, VEX & Hostinger KVM 2 Worker Bridge (`v0.6.0`)
*Enable MCPs: `hostinger`, `cloudflare`, `upstash`, `resend`*
- [ ] **P6-T1**: Build `apps/worker` (rootless Docker container for Hostinger KVM 2) consuming Cloudflare Queue jobs for deep AST scans, OSV.dev + CISA KEV hourly Watchtower matching, and 24h ENISA alert emails/webhooks. *(Branch: `feat/p6-cra-hostinger`)*
- [ ] **P6-T2**: Build Annex VII Technical Documentation PDF generator, OpenVEX editor, and R2 retention vault (7d / 1y / 5y / 10y). *(Branch: `feat/p6-cra-hostinger`)*
- [ ] **P6-T3**: Provision and deploy `apps/worker` to Hostinger KVM 2 via Hostinger MCP with zero-downtime Traefik/Caddy healthchecks. *(Branch: `feat/p6-cra-hostinger`)*

### Phase 7 — Astro 7.5 Marketing Site, SEO/GEO & Launch Blog (`v0.7.0`)
*Enable MCPs: `cloudflare`, `gsc`, `analytics-mcp`, `firecrawl`*
- [ ] **P7-T1**: Scaffold `apps/site` (Astro 7.5.2 + `@dualmark/cloudflare`) with `/` landing page, `/pricing`, `/llms.txt`, `/llms-full.txt`, JSON-LD schemas, and 100/100 Core Web Vitals. *(Branch: `feat/p7-astro-seo`)*
- [ ] **P7-T2**: Publish flagship blog post (`stop-ai-coding-agent-slopsquatting-eu-cra-2026.mdx`), 3 comparison hubs (`/compare/verdictci-vs-snyk`, `-semgrep`, `-coderabbit`), and programmatic `/rules/[id]` pages. *(Branch: `feat/p7-astro-seo`)*

### Phase 8 — Observability, First-Party PostHog Proxy & Security Hardening (`v0.8.0`)
*Enable MCPs: `sentry`, `posthog`, `playwright`*
- [ ] **P8-T1**: Wire Sentry error tracking across `apps/api`, `apps/web`, and `apps/worker`; deploy first-party PostHog Cloudflare Worker proxy (`/ingest/*`) honoring DNT/GDPR. *(Branch: `feat/p8-observability-hardening`)*
- [ ] **P8-T2**: Run adversarial red-team test suite (zip bombs, SSRF attempts, webhook replay, tenant cross-access, policy tamper) and verify 100% pass rate. *(Branch: `feat/p8-observability-hardening`)*

### Phase 9 — Automated 75-Second Demo Video Pipeline (`v0.9.0`)
*Enable MCPs: `playwright`*
- [ ] **P9-T1**: Set up `video/` Remotion project + Playwright v1.66 live-UI capture script + Kokoro-82M Apache 2.0 TTS voiceover pipeline rendering `verdictci-demo-75s.webm` and embedding it ungated on `/`. *(Branch: `feat/p9-demo-video`)*

### Phase 10 — Public Launch, npm Provenance & Enterprise `/ee/` Readiness (`v1.0.0`)
*Active MCPs: `github`, `cloudflare`, `dodopayments`, `gsc`*
- [ ] **P10-T1**: Publish `@verdictci/cli` and `@verdictci/mcp` to npm with SLSA Level 3 `--provenance`, submit sitemap to Google Search Console, and verify live Dodo Checkout end-to-end. *(Branch: `feat/p10-v1-launch`)*
- [ ] **P10-T2**: Scaffold `ee/` commercial boundary (SAML 2.0/OIDC SSO, SCIM 2.0, SIEM HMAC audit drain, air-gapped Docker Compose bundle) under `ee/LICENSE.enterprise`. *(Branch: `feat/p10-v1-launch`)*
