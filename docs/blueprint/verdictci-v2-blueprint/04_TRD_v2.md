# VerdictCI — Technical Requirements Document (TRD v2.0)

**Version**: 2.0 · **Date**: December 20, 2026
**Supersedes**: `docs/TRD.md` (repo) — self-contained; aligned to the audited codebase (63/63 tests green on `feat/gap-05-api-db-wiring`).

---

## 1. System Architecture

```
                          ┌────────────────────────────────────────────┐
                          │                DISTRIBUTION                │
                          │  npx verdictci   GitHub Action   MCP stdio │
                          │  (local, offline)  (CI, sticky PR)  (@verdictci/mcp │
                          │                        in Antigravity 2 /  │
                          │                        Claude Code)        │
                          └───────────────┬────────────────────────────┘
                                          │ structured JSON findings + SBOM
                                          │ (NEVER raw source code)
                                          ▼
   ┌─────────────────────────── apps/api (Hono on Cloudflare Workers) ───────────────────────┐
   │  /api/v1/health   /api/auth/* (Better Auth)   /api/v1/scans (API-key, tenant-scoped)   │
   │  /api/v1/billing/webhooks/dodo (raw-body HMAC)   /api/v1/public/badge/[org].svg        │
   └──────────┬──────────────────────────────┬──────────────────────────────┬───────────────┘
              │ Hyperdrive (pooling)         │ R2 (SBOM vault)              │ Queues
              ▼                              ▼                              ▼
   ┌─────────────────────┐      ┌─────────────────────┐      ┌──────────────────────────┐
   │  Neon Postgres      │      │  Cloudflare R2      │      │  apps/worker (Docker on  │
   │  (Drizzle 0.45.x)   │      │  sbom/{org}/{repo}/ │      │  Hostinger KVM 2 VPS)    │
   │  7 core tables      │      │  {tag}.cdx.json     │      │  CRA Watchtower cron:    │
   │  + Better Auth      │      │  retention 7d/1y/   │      │  OSV+CISA KEV → purl     │
   │  generated tables   │      │  5y/10y             │      │  match → Resend alert    │
   └─────────────────────┘      └─────────────────────┘      │  + VEX + Annex VII PDF   │
                                                              └──────────────────────────┘
   ┌─────────────────────────── apps/web (Next.js 16.5.3, Cloudflare) ──────────────────────┐
   │  /app/* control plane (noindex)     /v/[id] public receipt (viral)   /app/billing      │
   └────────────────────────────────────────────────────────────────────────────────────────┘
   ┌─────────────────────────── apps/site (Astro 7.5, static on Workers) ───────────────────┐
   │  /  /pricing  /compare/*  /blog/*  /docs/*  /tools/*  /llms.txt (+ @dualmark AEO twin) │
   └────────────────────────────────────────────────────────────────────────────────────────┘
```

**Non-negotiable property**: scanning happens at the edge (developer machine / CI runner / agent sandbox). The cloud receives only structured findings, verdicts, and signed SBOMs — making "zero source-code upload" a physical guarantee, not a policy.

---

## 2. Monorepo Topology (Turborepo + pnpm workspaces)

| Directory | Runtime / License | Responsibility | Audit status |
|---|---|---|---|
| `packages/scanner` | Node 22+ TS, Apache 2.0 | Lockfile parsers, typosquat engine, SSRF-guarded registry verifier, rules VCI-*, CycloneDX 1.6, RFC 8785, Ed25519 DSSE, bounded dir-scan | ✅ real, 571 lines |
| `packages/cli` | Node 22+, Apache 2.0 | `verdictci check/sbom/verify`, JSON mode, exit codes 0/1/2, tsup dist | ✅ real |
| `packages/mcp-server` | stdio MCP, Apache 2.0 | `verify_package`, `scan_diff`, `generate_sbom` | ✅ real (P11/B1) |
| `packages/db` | Drizzle 0.45.x + Neon | Schema, migrations, tenant helpers, pooled/HTTP clients | ✅ schema real |
| `packages/billing` | TS, Apache 2.0 | Dodo catalog (20-yr period guard), webhook verifier, grace logic | ✅ code-complete |
| `apps/api` | Hono 4/5, Cloudflare Workers | Auth, health, scans ingestion, Dodo webhooks, badge SVG | ✅ skeleton + GAP-05 |
| `apps/web` | Next.js 16.5.3 + Tailwind v4 | Dashboard, receipts, billing portal | ⚠️ scaffold → Phase 13 |
| `apps/site` | Astro 7.5 static | Marketing, SEO/GEO, llms.txt | ✅ workspace real (B1) |
| `apps/worker` | Node 22 Docker, Hostinger KVM 2 | Watchtower cron, VEX, Annex VII, R2 tiers | ✅ code + compose |
| `ee/` | Commercial | SSO/SCIM/audit-drain/license (v2.0) | boundary only |
| `.agents/` | Antigravity 2 harness | mcp_config (18, phase-gated), hooks (fail-closed), continue-engine skill | ✅ verified |
| `tests/invariants/` | Vitest | 26 files / 63 tests incl. red-team + tenant isolation | ✅ green |

---

## 3. Data Model (packages/db/src/schema.ts — Drizzle, PostgreSQL/Neon)

Core tables (verbatim from audited code):

- **repositories** — `id (ulid PK)`, `organizationId`, `provider (github|gitlab|bitbucket|local)`, `fullName`, `isPrivate`, `defaultBranch`, `craClassification (default|class_1|class_2|critical)`, `policyJson`; unique `(organizationId, fullName)`.
- **scanRuns** — `id (ulid PK, doubles as public receipt id)`, `organizationId`, `repositoryId FK`, `commitSha`, `prNumber`, `verdict (PASS_WITH_EVIDENCE|WARN|BLOCK)`, `readinessScore 0..100`, `criticalCount/highCount/mediumCount`, `rulesVersion`, `durationMs`, `isPublicReceipt`, `dsseEnvelopeJson`, `sbomStorageKey (R2)`; indexes `(organizationId, createdAt)`, `(repositoryId, commitSha)`.
- **findings** — `id`, `scanRunId FK cascade`, `organizationId`, `ruleId (VCI-DEP-001 …)`, `category (slopsquat|auth|secret|mcp_poison|cra_sbom)`, `severity`, `evidenceLevel (L0_PATTERN|L1_AST|L2_REGISTRY)`, `filePath`, `lineNumber`, `redactedMessage`, `fixPrompt`, `cweId`, `owaspAsiId (ASI01..10)`, `status (open|suppressed|resolved)`.
- **sbomComponents** — `purl` (indexed — sub-second reverse-CVE lookup), `componentType (library|ai_sdk|mcp_server|agent_skill)`, `licenseSpdx`, `sha256`, `releaseTag`, `activeKevCve` (Watchtower-populated), `vexStatus (affected|not_affected|fixed|under_investigation)`.
- **orgSubscriptions** — `dodoCustomerId`, `dodoSubscriptionId`, `planTier (community|pro|team|enterprise)`, `status (active|past_due|on_hold|paused|cancelled)`, `pastDueEndsAt` (7-day grace), `includedScansPerCycle`, `scansUsedThisCycle`, `eeLicenseKeyHash`.
- **dodoWebhookEvents** — `webhookId PK` (idempotency), `eventType`, `processedAt`.
- **apiKeys** — `keyPrefix (vci_live_…)`, `keyHash (SHA-256, unique; raw shown once)`, `scopes jsonb`, `expiresAt`, `lastUsedAt`.

Plus Better Auth generated tables (`user`, `session`, `account`, `verification`, `organization`, `member`) with `dodoCustomerId` added by `@dodopayments/better-auth`.

**Tenant rule**: every query on tenant tables filters by `organizationId` derived from the verified session or API key — enforced by invariant tests (`db-tenant-isolation.test.ts`).

---

## 4. API Contract (v1)

| Endpoint | Auth | Behavior |
|---|---|---|
| `GET /api/v1/health` | none | `{status:"ok"}` + version; used by compose healthcheck |
| `POST /api/v1/scans` | API key (`Authorization: Bearer vci_live_…`) | Ingest scan run: `{scanRunId, repositoryId, commitSha, verdict, readinessScore, findings[], sbomCdxJson?}`; idempotent on `scanRunId`; increments `scansUsedThisCycle`; emits overage event at threshold |
| `GET /api/v1/scans/:id` | session or key | Tenant-scoped scan detail |
| `POST /api/v1/billing/webhooks/dodo` | HMAC (raw body) | Verify `webhook-id/timestamp/signature` (constant-time) → record idempotency row → 200 → update entitlements on `subscription.*` events |
| `GET /api/v1/public/badge/[org].svg` | none | Immutable-cache SVG badge (verdict-colored) for READMEs |
| `GET /v/[id]` (web) | none | Public receipt (only `isPublicReceipt: true`); shows DSSE verify result |

**Exit codes (CLI/Action)**: `0` PASS_WITH_EVIDENCE/WARN · `1` BLOCK · `2` ERROR/INCOMPLETE (bounds hit) — never silently succeed on failure (fail-closed).

---

## 5. Security Architecture

1. **Fail-closed everywhere**: PreToolUse hooks return `{"decision":"deny","reason":…}` and exit `0` even in catch blocks; scanner throws on disallowed registry hosts (`SSRF_BLOCKED`); oversized/invalid targets → `INCOMPLETE`, exit 2.
2. **SSRF surface = 2 hosts**: `registry.npmjs.org`, `pypi.org` hardcoded `Set`; no user-controllable URL construction.
3. **Webhooks**: raw-byte HMAC-SHA256 via `standardwebhooks` semantics; idempotency by `webhook-id`; entitlement changes only on the 6 enumerated `subscription.*` events; never trust `return_url`.
4. **Secrets**: never in git (`.env.example` only); API keys stored as SHA-256 hashes with prefix for lookup; findings text passes through redaction before persistence.
5. **License hygiene**: `scripts/license-check.mjs` fails CI on GPL-3.0 (esp. Dodo `BillingSDK`) — Apache 2.0 purity is a build gate.
6. **OWASP Agentic Top 10**: the product both *enforces* ASI01–10 rules on customer repos and *obeys* them in its own harness (hooks fail closed, MCP tool allowlists, no unpinned `@latest` in `.agents/`).
7. **Receipt integrity**: DSSE (RFC 8785 canonical JSON) + Ed25519; `vci-2026-01` key id; public verify offline with published public key.

---

## 6. Agent Harness (`.agents/`)

- **`mcp_config.json`**: 18 servers; only `context7` + `github` enabled at start; each phase flips exactly the servers it needs (see file 10). Zero plaintext secrets (OAuth or env refs).
- **`hooks.json`**: `PreToolUse` → `safety-gate.mjs` (fail-closed deny on dangerous patterns), `PostToolUse` → `post-format.mjs` (Biome), `Stop` → `stop-verify.mjs` (verifies gates ran; 3-retry circuit breaker via `.agents/.agents/.stop-retry-count`).
- **`skills/continue-engine/SKILL.md`**: the state machine — load `STATE.md` → plan (context7 first) → execute → 5 gates (`pnpm biome check . && pnpm typecheck && AI_AGENT=antigravity pnpm test && pnpm build && pnpm license:check`) → fix root causes (never weaken tests, 3 attempts max) → conventional commit → advance STATE.md with next pre-engineered prompt → pause for `continue`.
- **Fresh chat at every phase boundary** (context hygiene); `/plan` before any multi-file change; `Turbo` forbidden until hooks verified; model = Orchestrator (paid) or Gemini Helium High (free).

---

## 7. Deployment Topology

| Surface | Platform | Trigger to build |
|---|---|---|
| `apps/site` | Cloudflare Workers Static Assets (Astro SSG) + `@dualmark/cloudflare` AEO (HTML for browsers, Markdown twins for AI crawlers) | Phase 12-T4 |
| `apps/api` | Cloudflare Workers (Hono tiny preset < 14 kB; 10ms CPU safe) + Hyperdrive → Neon | Phase 12-T4 |
| `apps/web` | Cloudflare (static shell + client fetch to api) — Workers Paid $5/mo at first Pro subscriber | Phase 12-T4 (staging) → 13 (prod UI) |
| `apps/worker` | Hostinger KVM 2 VPS (2 vCPU, 8 GB, 100 GB NVMe, ₹779–799/mo promo, ₹1,199 renewal) — rootless Docker Compose, healthcheck + restart policy; SSH-keys-only firewall, no public DB ports | Phase 13 (buy only when MRR ≥$100 or heavy jobs demand it) |
| DB | Neon Serverless Postgres (free: 100 projects, 1 GB/project, 10 branches, 100 CU-h) — migrations via `drizzle-kit push` on a branch first, then prod | Phase 12-T3 |
| npm | `verdictci` + `@verdictci/cli` + `@verdictci/mcp` with SLSA Level 3 provenance via `release.yml` | Phase 12-T6 |

**Scaling ladder**: $0 (Workers Free + Neon Free + R2 free 10 GB) → $5/mo Workers Paid at first Pro → ~$15/mo Neon Launch at 1 GB → KVM 2 at watchtower load → KVM 4 at multiple concurrent workers. Never pre-pay for scale (premature-scaling guard from the 400 QA).

---

## 8. Observability & SLOs

- **Errors**: Sentry (Developer free 5k/mo) via DSN; MCP available for agent triage.
- **Product**: PostHog (1M events/mo) behind first-party proxy `/ingest` honoring DNT/Sec-GPC; events: `cli_copied`, `scan_completed`, `receipt_created`, `checkout_started`, `webhook_processed`.
- **Uptime**: Worker healthcheck (`/api/v1/health`) + Cloudflare status; SLO target 99.9% for API.
- **CI**: GitHub Actions — biome → build → typecheck → `AI_AGENT=antigravity pnpm test` → license:check, all must be green to merge (branch protection ON at Phase 12-T2).
