# Deep Research: The Billion-Dollar Thesis, Market, and What To Build Next

**VerdictCI — AI Code Verification, Agent Supply-Chain Firewall & EU CRA / AIBOM Attestation Control Plane**

---

## 1. Direct Answer: What Should You Build?

**Keep building exactly what you started — VerdictCI — and ship it to launch in the next 2–4 weeks.** The idea already survived the hardest filters:

- A **structural shift** created it (AI coding agents now author a huge share of commits and hallucinate packages — "slopsquatting" is a documented, growing attack class).
- A **regulatory clock** forces budgets (EU CRA: active-exploit reporting live since Sept 11, 2026; SBOM + CE marking enforcement Dec 11, 2027; fines up to €15M / 2.5% turnover).
- It has a **frictionless wedge** (`npx verdictci check`, 6-line GitHub Action, MCP server inside the agent loop) that a solo founder can distribute at $0 CAC.
- Its **deterministic engine** (zero LLM inference in the core) keeps gross margins >90% — the architectural trait that made infrastructure open-core companies fundable.

The original research dossier (`docs/IDEA_AND_MOAT.md`) benchmarked VerdictCI against the top 2026 open-source contenders — MCP gateway, agent-native version control, org memory — and VerdictCI won on competitive density (low at this exact intersection), solo-founder feasibility, and buying urgency. That analysis remains sound. What has changed since: **your repo now has a verified engine behind the thesis** — the idea risk is retired; only execution risk remains.

---

## 2. Verified Namespace & Brand Facts (Checked December 20, 2026)

| Asset | Status | Action |
|---|---|---|
| npm package `verdictci` | ✅ **AVAILABLE** (registry API: not found) | Register immediately — `npx verdictci` is the growth wedge |
| npm scope `@verdictci/*` (cli, mcp, scanner) | ✅ **AVAILABLE** | Register `@verdictci` org on npm the same day |
| GitHub org `github.com/verdictci` | ✅ **AVAILABLE** (404) | Claim it before launch |
| **GitHub Marketplace action name "VerdictCI"** | ⚠️ **TAKEN** — `syntax-dot/verdict-ci` (v0.1.1) publishes a GitHub Action named "VerdictCI" that runs **prompt/agent/RAG evals in CI** | See collision strategy below |
| Domain `verdictci.com` | ❓ Unresolvable from this audit environment | Check at a registrar; secure `.com` + `.dev` before any public launch |
| Trademark "VerdictCI" (USPTO/EUIPO/India) | ❓ Unknown | Run formal searches before incorporating; the dossier flagged this |

### Name-Collision Strategy (Important, Not Fatal)

The existing marketplace "VerdictCI" (syntax-dot) is a **different category** — LLM prompt/RAG eval gates for CI — not supply-chain security. Same name, adjacent audience (AI-native CI). Options, ranked:

1. **Coexist with explicit sub-branding (recommended, fastest)**: your action publishes as **"VerdictCI Security — AI Supply-Chain Firewall"** in the marketplace listing title, with the CLI/brand unchanged. Marketplace search will show both; yours differentiates in the first 5 words. Zero rework.
2. **Rename the action only**: e.g. `verdictci-firewall` or `verdictci/security-action`, keeping the product brand. Small SEO cost.
3. **Full rename** (e.g. "Verdict", "Proofmerge", "AttestCI"): only if trademark search surfaces real conflict. Costs you the repo history branding — avoid unless legally forced.

**Regardless**: file the npm scope and GitHub org **today** — those are first-come-first-served and are your real distribution assets.

---

## 3. Market Size & Money Flows (From the Original Research Dossier, Dec 2026)

> Figures below are carried from the repo's own sourced dossier (`docs/IDEA_AND_MOAT.md`, `docs/MONETIZATION_DODO.md`), which cited market-research firms and funding trackers. Treat ranges, not decimals, as the signal.

- **Application Security (global)**: ~$55.1B in 2026 (PayNXT360 projection).
- **DevSecOps**: $10.9B–$11.5B in 2026, growing to ~$30–32B by 2031–2034 (13.7%–22.1% CAGR depending on scope — Fortune Business Insights / Mordor Intelligence).
- **Software Supply Chain Security**: $3.5B–$5.5B in 2025–26, reaching $10B–$17.5B by 2030–2036 (~13–17% CAGR); **Europe is the fastest-growing region (~19.8% CAGR)** on CRA/NIS2/DORA pressure (Meticulous Research / Mordor).
- **Validation by capital**: Chainguard (supply-chain security) reached a **$3.5B valuation** (Series D); PostHog (MIT open-core devtools) **$1.4B**; Braintrust (LLM evals) ~$800M; Onyx Security (agent governance) ~$640M; AI code review raised $219M (CodeRabbit), $121M (Qodo), $79M (Greptile).
- **White space**: a VC Request-for-Startups directory showed **AI code verification: 2 firms asking, 0 funded** — versus general agent security: 72 funded. You are building in the open quadrant.

### The Demand Evidence (Why Now)

- AI-assisted commits ship 3–4× faster while monthly security findings rose **~10×** in Fortune 50 telemetry, driven by a **322% surge in privilege-escalation paths** (Apiiro).
- Veracode's benchmark of 100+ LLMs: **45% of AI-generated code samples failed security tests**; 86% failed XSS defenses — flat even as functional quality improved.
- ICML 2026 *SusVibes*: **79.3% of functionally working agent solutions contained exploitable vulnerabilities**. Georgia Tech traced 74 confirmed CVEs to AI coding tools by April 2026.
- **Slopsquatting is deterministic attack surface**: 43% of hallucinated package names repeat across prompts — attackers pre-register them (one slopsquatted name hit 30,000+ downloads in 3 months, per Socket.dev).
- **MCP is the new perimeter**: an audit of 5,200+ public MCP servers found **53% rely on static API keys** vs. 8.5% OAuth (Astrix) — exactly the poisoning surface your `VCI-ASI01..10` rules audit.

---

## 4. Competitive Landscape (Late 2026) — Where VerdictCI Wins

| Competitor class | Players | What they miss that VerdictCI does |
|---|---|---|
| Legacy SAST/SCA | Snyk, Semgrep, CodeQL, Veracode | Pre-install slopsquatting firewall (they scan **after** `npm install` runs lifecycle hooks); MCP/`AGENTS.md`/`SKILL.md` poisoning rules; signed CRA dossier bundle (SBOM+AIBOM+VEX+receipt) |
| AI code review | CodeRabbit, Qodo, Greptile | Review *diffs*, not the **agent supply chain**; no registry-age gates; no Ed25519 receipts; no EU CRA retention vault |
| Supply-chain security | Chainguard, Socket.dev | Chainguard = hardened base images (different wedge); Socket = npm/PyPI telemetry dashboards, not an **in-agent PreToolUse firewall**, and not CRA-first |
| SBOM/compliance tools | Syft/Grype (OSS), Anchore, FOSSA | Point-in-time generators, not continuous watchtower with 24h ENISA clock + Annex VII exports + 10-year vault |
| Eval-in-CI (name neighbor) | syntax-dot "VerdictCI" | Different problem entirely (LLM eval gates) — no overlap in functionality, only in name (see §2) |

**Your defensible intersection**: *in-agent interception (PreToolUse + MCP) × deterministic registry/AST evidence × cryptographic compliance receipts × open-source distribution.* No funded player occupies all four.

---

## 5. The Three-Stage Land-and-Expand Moat

1. **Stage 1 — Viral wedge (Months 1–6, $0 → first users)**: `npx verdictci check`, the 6-line GitHub Action with sticky PR comments + public `/v/[receipt]` badges, and `@verdictci/mcp` inside Antigravity 2 / Claude Code. North-star metric: **Weekly Active External Repositories**.
2. **Stage 2 — System of record (Months 6–18, MRR compounding)**: continuous CRA/AIBOM vault — every release stores a signed SBOM; Watchtower matches new CISA KEV / OSV entries against **historical** releases within the 24-hour ENISA clock; VEX statements + Annex VII exports. Retention deepens NRR (10-year vault = enterprise-grade lock-in).
3. **Stage 3 — Agentic factory control plane (Months 18–48)**: org-wide MCP allowlists, agent skill provenance, fleet-wide attestation — the governance layer for companies running hundreds of coding agents.

### Honest Billion-Dollar Path (Milestones, Not Hype)

A $1B DevTools outcome typically requires reaching ~$100M+ ARR at strong net retention on a multi-billion TAM. The credible ladder for you:

| Milestone | Rough timing | What it proves |
|---|---|---|
| 100 external repos running the Action | Month 1–2 | Wedge virality |
| First 10 paying Pro/Team ($29–$149) | Month 2–4 | Willingness to pay |
| $3K MRR, <4% monthly churn | Month 4–6 | PLG engine works (go full-time signal) |
| $25K MRR, first Enterprise ($1,499) | Month 9–12 | CRA urgency converts; NRR >110% |
| $1M ARR, 3+ inbound enterprise pilots | Month 18–24 | Category leadership; seed/Around territory |
| $10M ARR with EU compliance franchise | Year 3–4 | The Chainguard/PostHog trajectory |

The probability of reaching the last row is low for any startup — but VerdictCI's cost structure ($0 infra until revenue), open-source distribution, and regulatory tailwind make the **risk-adjusted** expected value among the highest available to a solo technical founder in Dec 2026.

---

## 6. Risk Register (Brutal Version — Extended From the 400 Q&A)

| # | Risk | Likelihood | Mitigation |
|---|---|---|---|
| R-1 | **Distribution failure** — building more instead of shipping/launching (the #1 startup killer per the dossier) | **High if you don't launch in January** | 14-day launch checklist (file 15); cap polish at 20% of time |
| R-2 | Name collision confusion (marketplace "VerdictCI" by syntax-dot) | Medium | Sub-brand listing title "VerdictCI Security"; claim npm scope + GitHub org now |
| R-3 | False-positive noise kills adoption ("just regex!" critique) | Medium | Registry evidence + evidence levels (L0/L1/L2) already in engine; publish reproducible benchmark repo vs. Semgrep/Snyk misses |
| R-4 | GitHub ships a native equivalent (Dependabot slopsquat rules) | Low-Medium (GitHub moves slowly here) | Speed + CRA dossier depth + cross-agent support (Antigravity, Claude, Codex, Cursor) — GitHub won't do EU compliance vaults fast |
| R-5 | Snyk/Semgrep add agent rules | Medium | They're seat-priced enterprises; you're unlimited-user + in-agent + receipts. Open-core + speed is your unfair advantage |
| R-6 | EU CRA enforcement slips or confusion about scope | Medium | Positioning already dual: "slopsquatting & auth-invariant protection" is the non-regulatory wedge; CRA is the expansion narrative |
| R-7 | Solo-founder burnout | Medium | The continue-engine + invariant tests exist precisely to prevent this; enforce the 3-attempt circuit breaker |
| R-8 | Dodo/Payment edge cases (UPI 48h mandate window, chargebacks) | Low | Already handled in code (webhook-driven entitlements, never trust return_url); playbook in file 06 |
| R-9 | npm scope squatted before you register | **Low today, catastrophic later** | **Register `verdictci` + `@verdictci` org on npm TODAY — it is free** |
| R-10 | Hallucinated bugs from the AI agent itself | Ongoing | GUARDRAILS.md contract + 63 invariant tests + fail-closed hooks — keep the discipline, never weaken tests |

---

## 7. Why the "Continue" Build Model Is the Right One

Your repo is living proof the pattern works: 40+ commits, every one gated on deterministic verification, a state ledger that any agent can rehydrate, and a latest branch that is 100% green. The remaining work (deploy, publish, wire live secrets, launch) is *exactly* the kind of well-defined, tool-driven work agents excel at — which is why `12_PROMPT_ENGINEERING_BUILD_PLAN.md` continues the same state machine through Phase 14.

**The one thing the agent cannot do for you: press Launch.** Distribution (HN, PH, Reddit, dev Twitter/X, Discord communities) is the founder's job — schedule it now, before the next line of code.
