## **5. Production PRD, TRD, Database Schema, and Repository Materialization Blueprint**

Everything below is written as directly executable engineering specifications ready to save into docs/PRD.md, docs/TRD.md, and packages/db/src/schema.ts.

### **Product Requirements Document (**docs/PRD.md**)**

**Product Name**: VerdictCI (verdictci.com · github.com/\<org\>/verdictci)  
**Product Thesis**: Deterministic AI code verification, slopsquatting firewall, MCP/agent-config security auditing, and cryptographically signed EU CRA / AIBOM attestation infrastructure—built Apache 2.0 open-core with a hybrid cloud control plane.  
VerdictCI serves three progressive personas along one bottom-up adoption ladder. **Arjun (AI-Speed Indie Builder / Senior Dev)** uses Google Antigravity 2, Claude Code, or Cursor daily and needs sub-3-second local and CI protection against hallucinated packages, exposed secrets, and skipped auth guards without false-positive noise. **Elena (Startup CTO / Staff Engineer)** leads a 10–40 developer B2B SaaS team selling into the US and Europe and needs unlimited-user CI enforcement, MCP governance, and automated CycloneDX SBOM/AIBOM tracking across 25+ private repositories ($149/mo Team tier). **Marcus (VP of Security / CISO)** owns EU Cyber Resilience Act (Dec 2027) compliance and 24-hour active-exploit response across distributed software products and needs 10-year immutable SBOM release vaults, VEX exploitability tracking, SAML/SCIM, SIEM audit drains, and Annex VII dossiers ($1,499/mo Enterprise tier).

#### **Functional Requirements & Phased Release Scope**

| Req ID | Feature & Deterministic Behavior | Release | Testable Acceptance Criteria (Given / When / Then) |
| :---- | :---- | :---- | :---- |
| **FR-01** | **Slopsquatting & Dependency Firewall** (npm, pnpm, yarn, bun, pip, uv) | **v0.1** | **Given** a package.json or requirements.txt containing a non-existent package, a package published \<30 days ago, or a Levenshtein-distance ≤1 lookalike of a top-10k package, **When** verdictci check runs, **Then** exit code 1 triggers with rule VCI-DEP-001/002/003, registry evidence, and zero installation executed. |
| **FR-02** | **AI-Specific Security & Auth Invariant Auditor** (AST + deterministic rules) | **v0.1** | **Given** Next.js/Hono/Express routes or Supabase/Drizzle schemas with missing session validation, hardcoded placeholder secrets (supersecretkey), SQL string interpolation, SSRF unvalidated fetch(userUrl), or disabled RLS, **When** scanned, **Then** VerdictCI emits exact file:line, CWE mapping, redacted evidence, and an agent-ready fix prompt. |
| **FR-03** | **MCP & Agent Config Poisoning Scanner** (OWASP ASI01–ASI10) | **v0.1** | **Given** .agents/mcp_config.json, .mcp.json, AGENTS.md, CLAUDE.md, SKILL.md, or .agents/hooks.json, **When** scanned, **Then** flag plaintext API keys, hidden Unicode/zero-width prompt injections, unpinned @latest npx packages, fail-open hooks, and wildcard destructive MCP grants. |
| **FR-04** | **CycloneDX 1.6 SBOM + AIBOM & Ed25519 Signed Verdict Receipt** | **v0.1** | **Given** any scanned repo + Git commit SHA, **When** verdictci attest runs, **Then** output deterministic sbom.cdx.json (listing all packages + detected AI SDKs/models/MCP servers) wrapped in a DSSE Ed25519 signature verifiable offline via verdictci verify. |
| **FR-05** | **GitHub Action & Sticky PR Comment + Baseline Mode** | **v0.1** | **Given** a PR on GitHub with verdictci/action@v1, **When** pushed, **Then** update a single sticky PR comment grouping findings by Risk Impact (not alphabetical order), suppress legacy baseline debt via --baseline, and set GitHub Commit Status PASS_WITH_EVIDENCE or BLOCK. |
| **FR-06** | **Official VerdictCI MCP Server (**@verdictci/mcp**) & PreToolUse Hook** | **v0.2** | **Given** @verdictci/mcp connected to Google Antigravity 2 or Claude Code, **When** the coding agent attempts to install a package or finish a task, **Then** the PreToolUse hook validates package legitimacy live and MCP tools (verify_diff, check_package, generate_sbom) return structured JSON within 2s. |
| **FR-07** | **Multi-Tenant Cloud Control Plane & Better Auth** | **v0.4** | **Given** a user signing in via GitHub/Google/Email on app.verdictci.com, **When** connecting an org and syncing a CI run via scoped API token, **Then** dashboard displays org posture score (0–100), PR verification feed, finding triage drawer, and public shareable receipt /v/\[receiptId\] with strict tenant isolation. |
| **FR-08** | **Dodo Payments Hybrid Subscriptions, Metered Usage & License Keys** | **v0.5** | **Given** an org upgrading to Pro/Team/Enterprise via Dodo Checkout, **When** Dodo sends verified subscription.active / subscription.renewed / subscription.on_hold webhooks, **Then** Postgres entitlements update idempotently within 2s, excess scans ingest to Dodo Usage Meters (POST /events/ingest), and self-hosted /ee/ keys validate via POST /licenses/validate. |
| **FR-09** | **24-Hour EU CRA CVE Watchtower & Annex VII / VEX Export** | **v0.7** | **Given** historical release SBOMs stored in Neon/R2, **When** a daily/hourly OSV + CISA KEV sync detects an actively exploited CVE matching a stored component, **Then** Resend triggers an alert within 15 minutes and generates a pre-filled EU CRA 24h ENISA early-warning & Annex VII technical dossier PDF/JSON. |
| **FR-10** | **Enterprise** /ee/ **Controls (SAML SSO, SCIM, Audit Drain)** | **v1.0** | **Given** a valid Enterprise license key, **When** an admin configures Okta/Entra SAML 2.0 via @better-auth/sso and SCIM 2.0, **Then** org login enforces SSO, every policy/key change writes an HMAC-chained audit log, and events stream to SIEM webhooks. |

#### **Non-Functional Requirements (Hard Invariants)**

* **Performance**: Local CLI scan \<3s (500-file repo); Edge API p95 \<150ms; Astro marketing/docs pages LCP \< 1.5s, INP \< 100ms, CLS \< 0.05  
* 141  
* .  
* **Privacy & Trust**: Zero source-code upload; zero default CLI telemetry; strict secret redaction on all outputs  
* 45  
* .  
* **Security**: Fail-closed PreToolUse hooks; constant-time webhook signature verification; parameterized Drizzle queries only; zero dangerouslySetInnerHTML on untrusted scan payloads.  
* **Portability**: Cross-platform Node.js 22+ LTS CLI (macOS, Linux, Windows); 1-command Docker Compose self-hosting.
