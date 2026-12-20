# Open-Source License & Governance Strategy

## 1. The Decision (Already Correct — Keep It)

**Apache License 2.0 for the entire core + a commercial `/ee/` boundary.** This was chosen over the alternatives for verified reasons:

| Option | Verdict | Why |
|---|---|---|
| **Apache 2.0** ✅ | **Core license** | OSI-approved; explicit patent grant + retaliation + trademark exclusion; lowest enterprise legal friction (Kubernetes-class standard); maximizes CI/agent adoption |
| MIT | Rejected (for core) | No explicit patent protection — matters once competitors appear |
| AGPLv3 | Rejected | Many enterprises ban AGPL internally — would kill the CLI/Action adoption wedge |
| BSL 1.1 / SSPL / Elastic v2 | Rejected | Not OSI open source; suppresses the GitHub viral loop; the 2021–2026 relicensing wave (Elasticsearch→OpenSearch, Terraform→OpenTofu, Redis→Valkey, Cal.com→forks) proves foundation-backed forks are irreversible |

**Current state (audited)**: full official Apache-2.0 text restored in `LICENSE` (B1 branch, commit `d9eab46`); `ee/LICENSE.enterprise` for commercial modules; `LICENSING_PROMISE.md` codifies the no-relicense commitment.

## 2. The Boundary (What's Free vs Paid — Forever)

**Apache 2.0 core — never paywalled**: `packages/scanner`, `packages/cli`, `packages/mcp-server`, `packages/db`, `packages/billing`, `apps/api`, `apps/web` (single-org dashboard), `apps/site`, `action.yml`, local SBOM generation, all deterministic rules.

**Commercial `/ee/`**: SAML/OIDC SSO, SCIM 2.0, 10-year CRA vault SLA, ENISA 24h incident packs, SIEM audit drain, air-gapped license keys, multi-org governance. Pattern: Infisical (`ee/` directory), Langfuse, PostHog.

## 3. Dependency Hygiene (CI-Enforced)

- `scripts/license-check.mjs` fails the build on any GPL-3.0 dependency — specifically guarding against Dodo's **GPL-3.0 `BillingSDK`** and `dodo-sync`. Build billing UI from MIT shadcn/ui + the Apache-2.0 `dodopayments` SDK + `@dodopayments/better-auth`.
- Vendoring GPL-3.0 code into an Apache 2.0 tree would impose copyleft on the combined work — an existential licensing accident. The check runs in CI on every PR.

## 4. Contribution Governance

- **DCO 1.1** (`Signed-off-by:` trailer) on core PRs — zero-friction for contributors, legally sufficient.
- **CLA required only for `/ee/` contributions** (rare; state it in the PR template).
- Add `CONTRIBUTING.md` + `SECURITY.md` (security.txt pointing to a private disclosure channel — never public GitHub issues for vulnerabilities) at launch.
- `.github/PULL_REQUEST_TEMPLATE.md` referencing the 5 gates + test-integrity rule.

## 5. Trademark & Namespace Actions (This Week)

1. **Register npm org `verdictci` + package `verdictci`** (verified available Dec 20, 2026 — first-come-first-served).
2. **Claim GitHub org `verdictci`** (available at audit time).
3. Secure domains: `verdictci.com` (primary), `verdictci.dev` (docs redirect) — verify at a registrar.
4. Trademark searches (USPTO, EUIPO, India IP) before incorporating; the GitHub Marketplace already hosts an unrelated "VerdictCI" action (syntax-dot, LLM-eval gates) — differentiate the listing title as **"VerdictCI Security — AI Supply-Chain Firewall"** and document the distinct category (supply-chain security vs. eval gates).
5. Keep the `VerdictCI` name in the repo/product only if trademark search is clean; otherwise the rename decision happens BEFORE launch (cheap now, expensive after HN).

## 6. Promises That Bind (Public Commitments)

From `LICENSING_PROMISE.md` — restate on `/security` and in README:
1. The scanner core stays Apache 2.0 forever; no BSL/relicense rug-pull.
2. Zero source-code upload; zero default telemetry; DNT honored.
3. Receipts verify offline with a published public key — no vendor lock-in on your compliance evidence.
