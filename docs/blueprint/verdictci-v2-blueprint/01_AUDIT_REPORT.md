# VerdictCI Deep Audit Report — "Is Everything Okay So Far?"

**Audit date**: December 20, 2026 · **Auditor method**: full clone + `pnpm install` + complete gate runs on every branch, file-by-file code review, doc completeness verification.

---

## 1. Executive Verdict

**You have completed up to P10-T2 on the default branch — but the real frontier is GAP-05 on `feat/gap-05-api-db-wiring`, which is 3 unmerged generations ahead and 100% green.**

| Question | Answer |
|---|---|
| Is the ledger (STATE.md P0→P10 "COMPLETE") accurate? | **Mostly yes** — every claim I re-ran locally passes, EXCEPT `pnpm build` fails on the default branch (fixed in P11). |
| Is the latest code healthy? | **Yes.** `feat/gap-05-api-db-wiring`: 6/6 builds, 8/8 typechecks, 100 files Biome-clean, 63/63 tests, license hygiene pass. |
| Is anything broken? | The **default GitHub branch** (`feat/p10-v1-launch`) fails `pnpm build` (`tw-animate-css` missing + no `dist/` outputs for CLI/MCP). `main` is a 1-commit stale baseline. |
| Is it production-ready? | **No — it is "verified engine + scaffold UI."** The deterministic core is real and tested; the web dashboard, live deployments, npm publishing, and billing wiring are not done yet. |
| Biggest risk? | Stopping here. The repo says "v1.0.0 complete" but nothing is deployed, published, or earning. The gap from here to first MRR is ~2 focused weeks (see `12_PROMPT_ENGINEERING_BUILD_PLAN.md`). |

---

## 2. Verified Gate Runs (My Actual Results, Dec 20 2026)

| Branch | Biome | Typecheck | Tests | Build | License |
|---|---|---|---|---|---|
| `feat/p10-v1-launch` (default) | ✅ 84 files clean | ✅ 8/8 | ✅ 52/52 (19 files) | ❌ **FAILS** — `apps/web` cannot resolve `tw-animate-css` | ✅ pass |
| `feat/p11-real-cli-mcp-action` | ✅ clean | ✅ 8/8 | ✅ 53/53 (20 files) | ✅ 4/4 | ✅ pass |
| `feat/b1-fail-closed-verdicts` | ✅ (ledger: 98 clean) | ✅ 8/8 | ✅ 61/61 (25 files, ledger + verified via child branch) | ✅ 6/6 (ledger) | ✅ pass |
| `feat/gap-05-api-db-wiring` (**true latest**) | ✅ 100 files clean | ✅ 8/8 | ✅ **63/63 (26 files)** | ✅ **6/6** | ✅ pass |
| `main` | — | — | — | stale 1-commit "initial blueprint baseline" | — |

Environment used: Node 24.23.0, pnpm 10.12.1, `pnpm install --frozen-lockfile` (7.3s — dependency tree is lean and healthy).

---

## 3. Branch Topology (Linear Chain — Merge Is Trivial)

```
main  (bba75a6 — stale blueprint baseline)
  │
  └─ feat/p10-v1-launch (b5a75f4 — DEFAULT branch, P0→P10 ledger "COMPLETE")
       │   ❌ pnpm build FAILS (tw-animate-css)
       │
       └─ feat/p11-real-cli-mcp-action (54ea7c7)
            │   ✅ real tsup dist builds for CLI+MCP, recursive dir scan,
            │      real action.yml verdict, CI now runs build before tests
            │
            └─ feat/b1-fail-closed-verdicts (676d785)
                 │   ✅ B1-T1..T6: fail-closed verdicts, maxFiles/maxFileBytes/
                 │      maxDepth + symlink guards, verify-tarballs.mjs,
                 │      official Apache-2.0 license text restored, real Astro
                 │      @verdictci/site workspace, SBOM scope labels
                 │
                 └─ feat/gap-05-api-db-wiring (a0ad1fb — TRUE LATEST)
                      ✅ DB-backed API key lookup, tenant-scoped
                         POST /api/v1/scans ingestion, biome .astro ignore
                      📌 commit message: "PR #3 awaiting owner approval"
```

Because every branch is a **linear descendant** of the previous one, merging is a clean fast-forward — zero merge conflicts possible.

---

## 4. What Is Genuinely Built (Verified By Code Read + Tests)

### Real, working, deterministic engine ✅
- **`packages/scanner`** (571 lines): lockfile parsers (`package.json`, `requirements.txt`, `pyproject.toml`), Levenshtein typosquat detection vs. top-package allowlists, **live registry verification with SSRF host allowlist** (`registry.npmjs.org` / `pypi.org` only — attempted other hosts throw `SSRF_BLOCKED`), deterministic rules (`VCI-ASI01`, `VCI-SEC01`, `VCI-SSRF01`, `POLICY_TAMPER_DETECTED`), CycloneDX 1.6 SBOM generator, RFC 8785 canonical JSON, Ed25519 DSSE receipt sign/verify, bounded recursive directory scan (maxFiles / maxFileBytes / maxDepth / symlink guards).
- **`packages/cli`**: `verdictci check | sbom | verify` with `AI_AGENT` JSON mode, correct exit codes (0 pass / 1 block / 2 error), publishable tsup dist.
- **`packages/mcp-server`**: stdio MCP server (`verify_package`, `scan_diff`, `generate_sbom`) with zero SSRF surface.
- **`packages/billing`**: Dodo plan catalog (Pro/Team with the 20-year `subscription_period` guard), constant-time HMAC-SHA256 webhook verifier, idempotency + 7-day `past_due` grace logic.
- **`packages/db`**: Drizzle schema (repositories, scanRuns, findings, sbomComponents, orgSubscriptions, dodoWebhookEvents, apiKeys) + tenant isolation helpers.
- **`apps/api`**: Hono on Workers skeleton — health, auth config, API-key middleware, DB-backed key lookup + tenant-scoped scan ingestion (GAP-05).
- **`apps/worker`**: EU CRA Watchtower purl→CVE matcher, OpenVEX generator, R2 retention tiers, rootless Docker compose for Hostinger KVM 2.
- **`action.yml`**: real verdict + sticky-comment pattern (per P11-T2).
- **Harness**: 26 invariant test files / 63 tests, Biome, Turborepo, SLSA provenance release workflow, license-check (zero GPL-3.0), fail-closed Antigravity hooks (safety-gate / post-format / stop-verify with 3-retry circuit breaker), continue-engine skill, phase-gated 18-MCP config.

### Scaffold-level (exists, passes token tests, NOT production) ⚠️
- **`apps/web` dashboard**: pages render but are placeholder-grade — e.g. `/app` Risk Inbox renders `<TriageQueue items={[]} />` with inline styles. The premium DESIGN.md system (OKLCH tokens are in `globals.css`, but the Linear/Geist/Stripe-grade components are not built).
- **`apps/site`**: real Astro workspace with index/pricing/3 compare pages/blog + `llms.txt` — but copy is minimal and untested against real Core Web Vitals.
- **`ee/`**: README + compose only (correct — enterprise comes later).
- **`video/`**: storyboard JSON + pipeline doc only; no render yet.
- **Releases**: `release.yml` exists but **no `v1.0.0` tag exists and no npm packages have ever been published**.

### Not started ❌
- Live deployments (Cloudflare Workers site/api, Hostinger worker), Neon production database + migrations run, GitHub App installation flow, Dodo live products + checkout, R2 bucket, domain verdictci.com + DNS, real receipts flowing to `/v/[id]`, Watchtower cron live, PostHog/Sentry live, launch (HN/PH), and the actual production dashboard UI.

---

## 5. Bug & Gap Register (Prioritized)

| # | Severity | Finding | Fix (already exists?) |
|---|---|---|---|
| G-01 | **P0** | Default branch `pnpm build` fails (`tw-animate-css` undeclared in `apps/web`; no `dist/` for CLI/MCP) | ✅ Fixed in P11 — **just merge the chain** |
| G-02 | **P0** | 3 unmerged branches; default branch 4 generations behind; `main` stale | Merge `feat/gap-05-api-db-wiring` → default → `main`; set `main` default |
| G-03 | **P0** | GitHub CI has never run green on the merged state (branches were pushed but PRs await owner approval — "PR #3 awaiting owner approval") | Merge + push; CI.yml already runs build before typecheck/tests (P11 fix) |
| G-04 | P1 | No `v1.0.0` git tag → `release.yml` (SLSA npm publish) never triggered | Tag after merge; needs `NPM_TOKEN` + `PROVENANCE` secrets |
| G-05 | P1 | Dashboard UI is placeholder — DESIGN.md premium system not implemented | Phase 13 tasks (see build plan) |
| G-06 | P1 | No live Neon DB / migrations never run (`drizzle-kit push` never executed against a real database) | Phase 12-T3 |
| G-07 | P1 | No deployments: `wrangler.toml` exists but never deployed; Astro site not on Cloudflare; worker not on Hostinger | Phase 12-T4/T5 |
| G-08 | P1 | GitHub Action publishes to marketplace? Not listed — action works but org/repo naming and marketplace listing pending | Phase 13 |
| G-09 | P2 | Dodo billing is code-complete but no live products/checkout wired (`DODO_PRODUCT_*` empty in `.env.example`) | Phase 12-T6 |
| G-10 | P2 | Receipts: signer code exists but no live key rotation story; `VERDICTCI_SIGNING_PRIVATE_KEY` unset | Phase 12-T3 (generate + store) |
| G-11 | P2 | Watchtower is code + tests only; no cron schedule live; OSV/KEV feeds not actually polled on a timer | Phase 13 |
| G-12 | P2 | Demo video storyboard exists; no rendered assets | Phase 13 (75s script in this package) |
| G-13 | P3 | Docs contain dangling citation-reference numbers from the original research dossier (cosmetic) | Optional cleanup task |
| G-14 | P3 | `apps/web/tsconfig.tsbuildinfo` committed in P11 (build artifact in git) | Add to `.gitignore` |
| G-15 | P3 | Repo README says "Unzip this archive" (written for the pre-build blueprint zip, not for a live repo) | Rewrite as product README at launch |

---

## 6. Merge Plan (Do This First — 10 Minutes, Zero Conflict Risk)

```bash
# 1. Ensure everything is pushed
git checkout feat/gap-05-api-db-wiring && git pull origin feat/gap-05-api-db-wiring

# 2. Fast-forward the default branch to the true latest
git checkout feat/p10-v1-launch
git merge --ff-only feat/gap-05-api-db-wiring
git push origin feat/p10-v1-launch        # → triggers CI (build+typecheck+63 tests+license)

# 3. Merge into main and make it default
git checkout main
git merge --ff-only feat/p10-v1-launch    # or a PR for the audit trail
git push origin main
# GitHub → Settings → Branches → default branch = main
# GitHub → Settings → Pages / Actions: verify CI green on main

# 4. Clean up (optional, after PRs are merged)
git push origin --delete feat/p11-real-cli-mcp-action feat/b1-fail-closed-verdicts feat/gap-05-api-db-wiring
```

**If any GitHub PRs are already open** (commit messages suggest PR #3), merge them in order (P11 → B1 → GAP-05) via the GitHub UI instead — same result, better audit trail.

---

## 7. Doc Completeness Verification

| Artifact requested | Status in repo | Verified |
|---|---|---|
| 400 Q&A adversarial debate | `docs/ADVERSARIAL_DEBATE_400_QA.md` — **all 400 present** (20 arenas × 20, Q1→Q400), despite an intro line saying "200" | ✅ counted |
| PRD / TRD | Present but thin (35 / 242 lines) with dangling citation numbers | ⚠️ superseded by v2 in this package |
| MCP catalog | 16 providers verified + 18-entry config | ✅ consolidated in file 10 |
| Monetization | 7 streams + Dodo fee math + India compliance | ✅ consolidated in file 06 |
| SEO matrix + blog post | 11-route matrix + 92-line flagship post | ✅ consolidated in files 08–09 |
| Design system + wireframes | Tokens + 4-surface table | ✅ expanded in file 07 |
| Demo video | storyboard.json (4 scenes) + pipeline doc | ✅ expanded to full script in file 13 |
| License | Apache 2.0 restored in B1 + `ee/` boundary + LICENSING_PROMISE | ✅ file 14 |

---

## 8. Honest Scorecard

| Dimension | Score | Note |
|---|---|---|
| Deterministic engine correctness | **9/10** | Real logic, real tests, SSRF-guarded, fail-closed |
| Test/integrity discipline | **9/10** | 63 invariants, red-team suite, no weakened tests found |
| Harness & agent workflow | **9/10** | Hooks, state machine, MCP gating all work as designed |
| Web UI completeness | **3/10** | Placeholder pages; design system not implemented |
| Deployment/ops readiness | **2/10** | Nothing live; all config exists, zero execution |
| Distribution readiness | **1/10** | No tag, no npm, no marketplace, no launch |
| Docs & strategy | **8/10** | Deep research; minor citation artifacts |
| **Overall: "verified engine, pre-launch"** | **~6/10** | **The hard technical risk is retired. The remaining risk is pure execution: merge → deploy → publish → launch.** |

**Bottom line**: Everything is okay — *better than okay* — as long as you treat the next two weeks as the real v1.0.0. The continue-engine state machine is intact; feed it Phase 12 from `12_PROMPT_ENGINEERING_BUILD_PLAN.md` and keep replying `continue`.
