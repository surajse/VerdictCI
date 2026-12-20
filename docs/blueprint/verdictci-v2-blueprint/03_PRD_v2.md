# VerdictCI — Product Requirements Document (PRD v2.0)

**Version**: 2.0 · **Date**: December 20, 2026 · **Owner**: Founder
**Supersedes**: `docs/PRD.md` (repo) — this version is self-contained and launch-aligned.

---

## 1. Product Vision

**One line**: *Proof Before Merge* — the deterministic verification layer between AI coding agents and production.

VerdictCI is an **Apache 2.0 open-core** product with three compounding capabilities on one engine:

1. **Agent Supply-Chain Firewall** — blocks hallucinated (slopsquatted), typo­squatted, and brand-new packages *before* install, inside the agent loop (PreToolUse hook / MCP), in CI (GitHub Action), and locally (CLI).
2. **AI Code & Config Auditor** — deterministic rules for AI-specific failure modes: skipped auth guards, hardcoded secrets, SSRF-prone fetches, and OWASP Agentic Top 10 (ASI01–ASI10) config poisoning in `AGENTS.md`, `SKILL.md`, `mcp_config.json`, `.cursorrules`.
3. **EU CRA / AIBOM Attestation Control Plane** — CycloneDX 1.6 SBOM + AIBOM with Ed25519-signed receipts, a 24-hour exploit Watchtower across historical releases, VEX statements, and Annex VII dossier exports.

---

## 2. Personas (Bottom-Up Adoption Ladder)

| Persona | Profile | Core pain | First touch | Pays |
|---|---|---|---|---|
| **Arjun — AI-Speed Indie Builder** | Senior dev using Antigravity 2 / Claude Code / Cursor daily; ships side projects & client work | An agent-invented package or skipped auth guard reaching prod; noisy scanners he distrusts | `npx verdictci check` from a tweet/HN comment | $0 → Pro $29/mo when a 2nd private repo or watchtower matters |
| **Elena — Startup CTO / Staff Engineer** | 10–40 dev B2B SaaS selling to US + EU | Per-seat security pricing; no MCP governance; needs SBOM trail for enterprise deals | GitHub Action on a repo; public `/v/[id]` receipt badge | Team $149/mo (unlimited users) |
| **Marcus — VP Security / CISO** | Regulated vendor selling software into the EU | EU CRA Dec 2027: 24h active-exploit reporting, 10-year SBOM retention, Annex VII dossiers, SAML/SCIM, SIEM drain | Security page / compare pages / inbound pilot | Enterprise $1,499/mo or $14,990/yr |

## 3. Jobs-To-Be-Done

- **JTBD-1 (Arjun)**: "When my coding agent adds dependencies, I want non-existent/brand-new/lookalike packages blocked instantly, so I never install a slopsquat — without me babysitting the agent."
- **JTBD-2 (Arjun/Elena)**: "When a PR is ready, I want deterministic evidence (file:line, rule ID, registry proof) and a copy-paste fix prompt my agent executes, so review time drops and the PR merges green."
- **JTBD-3 (Elena)**: "When my team connects repos, I want org-wide enforcement and MCP allowlists without a per-seat tax, so security scales with CI velocity, not headcount."
- **JTBD-4 (Marcus)**: "When a new CVE is actively exploited, I want to know within hours which of my historical releases are affected, with a VEX statement and ENISA-ready dossier, so I meet the 24-hour clock."

---

## 4. Functional Requirements

> Format: **Given / When / Then** acceptance criteria. FR-01..FR-10 extend the repo PRD with implementation status; FR-11..FR-15 are the launch/v1.1 additions. Evidence levels: L0 pattern, L1 AST/structural, L2 live registry.

### Core Engine (shipped ✅ on latest branch)

- **FR-01 Slopsquatting & Dependency Firewall** — npm/pnpm/yarn/bun (package.json), pip (requirements.txt), uv/poetry (pyproject.toml).
  *Given* a manifest containing a non-existent package, a package published <30 days, or a Levenshtein ≤1 lookalike of a top-10k package, *when* `verdictci check` runs, *then* exit 1 with `VCI-DEP-001/002/003`, registry evidence (L2), and no install executed. Registry hosts hard-allowlisted (`registry.npmjs.org`, `pypi.org`) — any other host throws `SSRF_BLOCKED`. **Status: ✅ implemented + tested.**
- **FR-02 AI Security & Auth Invariant Auditor** — deterministic rules `VCI-SEC01` (hardcoded placeholder secrets), `VCI-SSRF01` (unvalidated user input into `fetch()`), missing session validation, SQL interpolation, disabled RLS. *Then* exact file:line, CWE mapping, redacted evidence, agent-ready fix prompt. **Status: ✅ core rules; expand rule packs in v1.1.**
- **FR-03 MCP & Agent Config Poisoning Scanner (OWASP ASI01–10)** — *Given* `.agents/mcp_config.json`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `.agents/hooks.json`, `.cursorrules`, *when* scanned, *then* flag plaintext API keys, hidden Unicode/zero-width prompt injection, unpinned `@latest` npx commands, fail-open hooks, wildcard destructive grants (`POLICY_TAMPER_DETECTED`). **Status: ✅ implemented + red-team tested.**
- **FR-04 CycloneDX 1.6 SBOM + AIBOM + Ed25519 Receipt** — deterministic `sbom.cdx.json` (components typed `library | ai_sdk | mcp_server | agent_skill`) over RFC 8785 canonical JSON, wrapped in DSSE Ed25519 envelope; `verdictci verify` validates offline. **Status: ✅ implemented (B1 added manifest-derived scope labels).**
- **FR-05 Recursive Bounded Directory Scan** — maxFiles / maxFileBytes / maxDepth limits + symlink escape guards; oversized trees return `INCOMPLETE` (exit 2) instead of hanging. **Status: ✅ (P11/B1).**

### Distribution Surfaces

- **FR-06 CLI (`verdictci`)** — `check | sbom | verify | help`; `--json` + `AI_AGENT` env JSON mode for agents; exit codes 0/1/2; sub-3s on 500-file repos; zero telemetry by default. **Status: ✅; publish to npm in Phase 12.**
- **FR-07 GitHub Action** — 6-line workflow; single sticky PR comment grouped by risk (not alphabetical); Check Run annotations; `--baseline` suppression; commit status `PASS_WITH_EVIDENCE | BLOCK`. Marketplace listing title: **"VerdictCI Security — AI Supply-Chain Firewall"** (name-collision mitigation, see research doc §2). **Status: ✅ action.yml real (P11); marketplace listing pending.**
- **FR-08 MCP Server (`@verdictci/mcp`)** — tools `verify_package`, `scan_diff`, `generate_sbom`; ≤2s structured JSON responses; workspace-confined; zero SSRF surface. Works in Antigravity 2, Claude Code, Codex, Cursor. **Status: ✅ buildable stdio server (P11/B1); npm publish pending.**
- **FR-09 Public Receipt Page `/v/[id]`** — zero-login verification artifact: verdict seal, Ed25519 signature check, immutable metadata (repo, commit SHA, ruleset version, SBOM SHA-256), checked/unchecked scope matrix, embeddable README badge + `/api/v1/public/badge/[org].svg`. Only renders scans with `isPublicReceipt: true`. **Status: ⚠️ route exists, needs live DB + receipts wired (Phase 12/13).**

### Cloud Control Plane

- **FR-10 Multi-Tenant Dashboard `/app/*`** — Better Auth (GitHub/Google/email), orgs, API keys (`vci_live_*` prefix, SHA-256 hashed, scoped: `scans:write`, `sbom:read`, `mcp:verify`); Risk Inbox, repo scan history, Top-3 Fix-First triage queue with 1-click **Copy Agent Fix Prompt**; `X-Robots-Tag: noindex`. **Status: ⚠️ scaffold; production UI is Phase 13 (see wireframes file 07).**
- **FR-11 Scan Ingestion API** — `POST /api/v1/scans` (API-key auth, tenant-scoped), idempotent by `scanRunId`; findings + verdict persisted; rate-limited via Upstash. **Status: ✅ GAP-05 wired to DB; live Neon in Phase 12.**
- **FR-12 Dodo Payments Billing** — Pro $29/mo ($290/yr), Team $149/mo ($1,490/yr), Enterprise $1,499/mo ($14,990/yr ACH/SEPA); `subscription_period` locked to 20 years (240 months) per Dodo gotcha; webhook-driven entitlements (`subscription.active/renewed/past_due/on_hold/plan_changed/cancelled`) verified via constant-time HMAC-SHA256 against raw bytes, idempotent via `webhook-id`; 7-day `past_due` grace; metered overage `$0.01/scan` (Pro) / `$0.008` (Team) via `POST /events/ingest`; Customer Portal for plan management. **Status: ✅ code-complete; live products/checkout = Phase 12-T6.**
- **FR-13 EU CRA Watchtower** — daily OSV + CISA KEV sync against stored `sbom_components.purl` across all historical releases; Resend alert ≤15 min on active-exploit match; OpenVEX statement + Annex VII dossier JSON/PDF export; R2 retention tiers 7d (Community) / 1y (Pro) / 5y (Team) / 10y (Enterprise). **Status: ✅ matcher+VEX+retention code; live cron = Phase 13.**
- **FR-14 GitHub App (v1.1)** — one-click install across org repos; PR check runs + sticky comments without per-repo PATs; repo sync into control plane. **Status: ❌ Phase 13.**
- **FR-15 Enterprise `/ee/`** — SAML 2.0/OIDC SSO (`@better-auth/sso`), SCIM 2.0, HMAC-chained audit log + SIEM drain, air-gapped license keys (`POST /licenses/validate`), 10-year vault SLA. **Status: ❌ boundary scaffolded; build in v2.0 only after 3 enterprise pilots.**

---

## 5. Non-Functional Requirements (Hard Invariants)

| Class | Requirement |
|---|---|
| Performance | CLI <3s (500-file repo); MCP tool <2s; Edge API p95 <150ms; site LCP <1.5s, INP <100ms, CLS <0.05 |
| Privacy | Zero source upload (only structured findings + SBOM JSON); zero default telemetry; DNT/Sec-GPC honored; secrets redacted in every output |
| Security | Fail-closed hooks (deny + exit 0 in catch blocks); constant-time webhook verify; parameterized Drizzle queries only; tenant filter (`org_id`) on every query; no `dangerouslySetInnerHTML` on scan payloads |
| Portability | Node 22+ LTS (macOS/Linux/Windows); 1-command Docker Compose self-host; Workers Free compatible (10ms CPU — Hono tiny preset) |
| Licensing | Apache 2.0 core; `/ee/` commercial; **zero GPL-3.0 deps** (CI-enforced); DCO for core PRs |
| Reliability | Idempotent webhooks; circuit-breaker (3 failed fix attempts → clean handoff); CI gates: biome+typecheck+test+build+license all green before merge |

---

## 6. Success Metrics (North Star + Funnel)

| Stage | Metric | Target (90 days post-launch) |
|---|---|---|
| North star | Weekly Active External Repositories (Action or CLI) | ≥150 |
| Activation | npx → first green scan completion | ≥60% |
| Viral | Public `/v/[id]` receipts created / week | ≥40 |
| Conversion | Free → paid (Pro/Team) | ≥3% of active orgs |
| Revenue | MRR | ≥$1,000 |
| Quality | False-positive report rate | <5% of findings disputed |
| Retention | Monthly logo churn (paid) | <4% |

## 7. Release Roadmap

| Version | Theme | Contents |
|---|---|---|
| **v1.0.0 (Phase 12)** | Launch | Merge chain → CI green → Neon live → Cloudflare deploys (site + api) → npm publish (SLSA) → tag + release notes → marketplace listing → landing polish |
| **v1.1.0 (Phase 13)** | Activation | Production dashboard UI (design system implementation), GitHub App, Watchtower live cron, R2 vault, billing E2E in test mode, demo video, docs site |
| **v1.2.0 (Phase 14)** | First MRR | Dodo live mode, onboarding emails, compare-page expansion, HN/PH launch, first 10 customers loop, usage metering live |
| **v2.0 (Months 6+)** | Enterprise | `/ee/` SSO/SCIM/audit drain, vertical rule packs (HIPAA/PCI/DORA), agent skill provenance, marketplace integrations |

## 8. Out of Scope (Explicit Non-Goals — v1.x)

- Custom ML models for finding severity (deterministic rules only — the AegisGate lesson in the 400 QA).
- SAST for non-JS/TS languages beyond dependency manifests.
- A general "AI security platform" — the wedge is verification + supply chain + CRA, nothing else until users pull.
- Kubernetes, multi-region, sales teams — forbidden until $25K MRR (premature-scaling guard).
