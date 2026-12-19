# VerdictCI Engineering & Anti-Hallucination Guardrails

## 1. Zero-Hallucination Dependency & API Policy
- **Verify Before Installing**: Never install an npm or PyPI package without verifying it exists on the official registry and matches pinned versions in `docs/TRD.md`.
- **Context7 First**: Always query `context7` MCP for current API signatures before configuring Next.js 16.5.3, Astro 7.5.2, Hono 4/5, Drizzle ORM 0.45.x (never `1.0.0-rc.6`), Better Auth v1.7.30, or `dodopayments` v2.66.0.
- **Zero Mock Placeholders**: Never leave `TODO`, `FIXME`, stubbed auth checks, or hardcoded mock arrays in production routes.

## 2. Licensing & Dependency Hygiene
- **Apache 2.0 Core**: `apps/*`, `packages/*` remain strictly Apache 2.0 (`LICENSE`).
- **Commercial Boundary**: Only `ee/` (`ee/LICENSE.enterprise`) contains Enterprise self-hosted SSO/SCIM/10-yr vault/ENISA/SIEM features.
- **GPL-3.0 Ban**: **NEVER** install or vendor `BillingSDK` (GPL-3.0). Build custom shadcn/ui billing components calling the official MIT-licensed `dodopayments` SDK and Dodo hosted Customer Portal.

## 3. Security & OWASP Agentic Top 10 (ASI01–ASI10) Invariants
- **Fail-Closed Gates**: All PreToolUse hooks must emit `{"decision":"deny","reason":"..."}` and exit `0` even inside `catch` blocks.
- **No Source Code Exfiltration**: CLI and GitHub Action scan locally and upload only structured JSON findings + CycloneDX 1.6 SBOMs (never raw source files).
- **Webhook Integrity**: Verify all Dodo Payments and GitHub webhooks using `standardwebhooks` / HMAC-SHA256 with constant-time comparison and idempotency keys in Neon Postgres.
- **Dodo Billing Gotcha**: Always set `subscription_period` to **20 years (240 months)**—never `1 month`.
- **Tenant Isolation**: Every Neon Postgres query on tenant-scoped tables MUST filter by `org_id` derived from the verified Better Auth session or signed API key.

## 4. Bug-Fixing & Test Integrity
- Never delete, skip (`it.skip`), or weaken assertions in `tests/invariants/` to make CI pass.
- If a test fails, fix the underlying implementation root cause and add a regression test.
- Stop and hand off cleanly after 3 failed repair attempts (enforced by `.agents/hooks/stop-verify.mjs`).
