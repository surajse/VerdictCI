# Prompt-Engineering Build Plan — Phases 12–14 ("continue" State Machine)

**This file answers**: "When I say *continue*, will the AI coding agent know what to do next?" — **Yes.** Each task below is a self-contained, copy-paste prompt in the exact format your repo's `continue-engine` already executes. Paste **Phase 12 Task 1** into Google Antigravity 2 once; after that, reply `continue` and the engine (reading `STATE.md` + this plan committed as `docs/BUILD_PLAN_v2.md`) advances task-by-task, phase-by-phase, pausing cleanly after each.

---

## 0. Prime Directives (Every Task, Every Agent, No Exceptions)

1. **Ground truth first**: read `AGENTS.md` → `STATE.md` → `GUARDRAILS.md` before touching anything. `/plan` before any multi-file change.
2. **Anti-hallucination**: query `context7` MCP before writing framework code; verify every package exists on the registry before installing; zero invented APIs — if unsure, stop and ask.
3. **The 5 gates must all exit 0** before any task is marked `[x]`:
   ```bash
   pnpm biome check . && pnpm typecheck && AI_AGENT=antigravity pnpm test && pnpm build && pnpm license:check
   ```
4. **Never** weaken/skip/delete `tests/invariants/`; fix root causes; 3 failed attempts → clean handoff (stop-verify hook enforces).
5. **Never** commit secrets; conventional commits (`feat(P12-T1): …`); update `STATE.md` (mark `[x]` + commit hash + write the next task's pre-engineered prompt into the Active Next Prompt block); pause for `continue`.
6. **Fresh chat at every phase boundary** (P12→P13→P14). Model: Orchestrator (or Gemini Helium High on free tier). Execution: Auto (never Turbo on untrusted input).
7. **Human-only checkpoints** (agent must pause and ask you): git pushes to `main`, Dodo live-mode toggle, npm publish (first time), spending money (Hostinger VPS), and anything touching `VERDICTCI_SIGNING_PRIVATE_KEY`.

---

## PHASE 12 — v1.0.0 LAUNCH (Branch: `feat/p12-launch`)

### P12-T1 — Merge the chain, make main green
**MCPs**: github. **You do this yourself first** (5 min, from `01_AUDIT_REPORT.md` §6): merge `feat/gap-05-api-db-wiring` → `feat/p10-v1-launch` → `main` (fast-forward, zero conflicts), push, set `main` default. Then paste:

```text
/plan
Read @AGENTS.md @STATE.md @GUARDRAILS.md @docs/BUILD_PLAN_v2.md.
Create branch feat/p12-launch from main. Task P12-T1: post-merge verification.
1) Run all 5 gates locally and confirm green (build 6/6, typecheck 8/8, 63 tests, biome, license).
2) Add .gitignore entry for apps/web/tsconfig.tsbuildinfo and remove it from git tracking.
3) Rewrite README.md as a PRODUCT readme (not "unzip this archive"): what VerdictCI is, npx verdictci check quickstart, GitHub Action snippet, MCP install for Antigravity 2/Claude Code/Cursor, link to docs/pricing/llms.txt, Apache 2.0 + ee/ boundary, badge. Keep it under 120 lines.
4) Commit feat(P12-T1): post-merge verification and product README. Update STATE.md with P12-T2 prompt. Pause for "continue".
```
**Acceptance**: gates green; README renders correctly; CI on GitHub runs green on `main` (check the Actions tab).

### P12-T2 — Branch protection + release hygiene
**MCPs**: github (repo settings via UI is fine — human checkpoint).
```text
Task P12-T2: 1) Add .github/workflows/ci.yml trigger for main (already includes feat/**) and require status checks via branch protection: enable "Require branches to be up to date", required check = the verify job. 2) Add a dry-run flag to .github/workflows/release.yml (workflow_dispatch) so it can be tested without publishing. 3) Update CHANGELOG.md skeleton for v1.0.0 summarizing P0→P11 (from STATE.md ledger). Gates → commit feat(P12-T2) → STATE.md → pause.
```

### P12-T3 — Neon live database + signing keys
**MCPs**: neon (dev branch first), context7.
```text
/plan Task P12-T3: Wire the live database.
1) Query context7 for drizzle-kit push current usage. 2) Using the Neon MCP, create project verdictci-prod and a staging branch; NEVER run migrations against the production branch directly — test on the throwaway branch first.
3) Generate the Ed25519 receipt signing keypair locally (node crypto, PKCS8 base64) — show me the exact commands but DO NOT commit the private key; add VERDICTCI_SIGNING_KEY_ID=vci-2026-01 and document the public key at apps/site/public/verdictci-public-key.pem.
4) Add packages/db/scripts/migrate.mjs (drizzle-kit push wrapper reading DATABASE_URL, refuses to run if url contains "localhost" unless FORCE=1).
5) Add invariant test: receipt sign→verify roundtrip using a fixture key. Gates → commit feat(P12-T3) → STATE.md → pause.
```
**Human checkpoint**: you create the Neon account + run the migration + store secrets (agent never sees prod credentials).

### P12-T4 — Cloudflare deploys (site + api)
**MCPs**: cloudflare (read-only until deploy approval), context7.
```text
Task P12-T4: 1) Query context7 for current wrangler deploy + static assets + Hyperdrive config. 2) Finalize apps/api/wrangler.toml: Hyperdrive binding to Neon, R2 bucket binding verdictci-vault, routes api.verdictci.com/*. 3) Add apps/site deploy config for Workers Static Assets with @dualmark/cloudflare AEO middleware (HTML for browsers, markdown twins for GPTBot/ClaudeBot/PerplexityBot/Accept: text/markdown). 4) Add pnpm deploy:site / deploy:api scripts. 5) Add smoke test script scripts/smoke.mjs: GET /api/v1/health, GET /, GET /llms.txt all return 200 (base URLs from env). Do not execute deploys — prepare them and print the exact commands. Gates → commit feat(P12-T4) → STATE.md → pause.
```
**Human**: run `pnpm deploy:api && pnpm deploy:site` after wiring secrets via `wrangler secret put` (list: DATABASE_URL, BETTER_AUTH_SECRET, DODO_*, R2_*, VERDICTCI_SIGNING_PRIVATE_KEY).

### P12-T5 — Secrets wiring + end-to-end smoke
```text
Task P12-T5: 1) Extend scripts/smoke.mjs to run against production URLs: health ok, homepage 200 + contains "Proof Before Merge", /llms.txt 200, badge endpoint returns image/svg+xml, /v/ missing-id returns 404 JSON. 2) Add tests/invariants/smoke-config.test.ts validating env completeness (no placeholder values like dodo_test_replace_me in production mode). 3) Document the required Cloudflare secrets table in docs/DEPLOYMENT.md. Gates → commit feat(P12-T5) → STATE.md → pause.
```

### P12-T6 — npm publish + tag v1.0.0 (SLSA)
**MCPs**: github, context7. **Human checkpoint: npm org + token.**
```text
Task P12-T6: 1) Register npm org "verdictci" (I will do this manually and provide NPM_TOKEN as a GitHub secret — confirm with me before proceeding). 2) Verify package.json names: verdictci (cli bin), @verdictci/mcp. 3) Verify release.yml: npm publish --provenance --access public for both packages, triggered by tag v*, with workflow_dispatch dry-run. 4) Add scripts/verify-tarballs.mjs to CI release job (pack and inspect contents — no .env, no keys). 5) Prepare release notes from CHANGELOG. Pause: ask me to create the git tag v1.0.0 and push it. Gates → commit feat(P12-T6) → STATE.md → pause.
```
**Human**: create npm org, 2FA, automation token → GitHub secret `NPM_TOKEN`; then `git tag v1.0.0 && git push --tags` → release.yml publishes with provenance. Verify `npx verdictci@latest check` on a clean machine.

### P12-T7 — GitHub Action marketplace listing
**MCPs**: github.
```text
Task P12-T7: 1) Polish action.yml metadata: name "VerdictCI Security — AI Supply-Chain Firewall", branding (color blue, icon shield), description ≤ 130 chars, inputs documented (api-token optional, fail-on, baseline). 2) Verify the action works end-to-end on a throwaway test repo README example (6-line workflow). 3) Prepare marketplace listing copy (how-it-works, screenshots checklist). Pause and ask me to publish the marketplace listing (repo → Release → publish action). Gates → commit feat(P12-T7) → STATE.md → pause.
```

### P12-T8 — Landing polish + launch assets freeze
**MCPs**: playwright (local render), chrome-devtools.
```text
Task P12-T8: 1) Verify apps/site pages vs DESIGN.md tokens (fonts, OKLCH, hairline borders) and fix deviations. 2) Add FAQ JSON-LD to pricing, Article+Breadcrumb to compare pages, connect the @graph (Organization/WebSite/SoftwareApplication with sameAs to github.com/verdictci + npmjs.com/org/verdictci). 3) sitemap.xml + robots.txt (disallow /app,/api; link /llms.txt). 4) Run Playwright screenshot pass on /, /pricing, 3 compare pages at 1280px + 375px; store in docs/screenshots/. 5) Freeze launch assets list in docs/LAUNCH_ASSETS.md. Gates → commit feat(P12-T8) → merge feat/p12-launch → main → tag v1.0.1. STATE.md: Phase 13 prompt ready. Pause — open a FRESH CHAT for Phase 13.
```

---

## PHASE 13 — v1.1 ACTIVATION (Branch: `feat/p13-activation`) — fresh chat, then `continue`

| Task | Goal (agent reads full prompt from STATE.md — summary here) |
|---|---|
| **P13-T1** | Implement the production dashboard per `07_UIUX_WIREFRAMES_DESIGN_SYSTEM.md`: shadcn/ui install, layout (left rail, ⌘K), Risk Inbox with real API data, finding drawer with Copy Agent Fix Prompt, dark obsidian default. MCPs: stitch, shadcn, playwright. |
| **P13-T2** | Wire receipts end-to-end: scan ingestion → DB → DSSE sign → R2 SBOM store → public `/v/[id]` page + badge SVG from real data (only `isPublicReceipt: true`). |
| **P13-T3** | GitHub App: manifest, installation flow, org repo sync, PR check runs + sticky comments via app identity (replaces PAT flow). MCPs: github. |
| **P13-T4** | Watchtower live: schedule OSV + CISA KEV sync (6h), purl match across sbomComponents, Resend alert ≤15 min, VEX statement generation. Decide Hostinger KVM 2 purchase (human checkpoint, only if MRR ≥$100 — else Cloudflare Cron Triggers). MCPs: hostinger (audit only), cloudflare. |
| **P13-T5** | Billing E2E in test mode: Dodo test products, checkout → webhook → entitlements → overage meter, 7-day grace simulation, Customer Portal deep-link. MCPs: dodopayments (test_mode, read first). |
| **P13-T6** | Render the 75-second demo video per `13_DEMO_VIDEO_SCRIPT.md` (Remotion + Playwright capture + Kokoro-82M); embed ungated on `/`. MCPs: playwright. |
| **P13-T7** | Docs site: `/docs` with rule pages VCI-* (from scanner rules — generated, not hand-written), `/docs/errors/[code]`, `/integrations/*`, free tools pages + Turnstile. MCPs: gsc (submit sitemap). |

---

## PHASE 14 — FIRST MRR LOOP (Branch: `feat/p14-mrr`) — fresh chat, then `continue`

| Task | Goal |
|---|---|
| **P14-T1** | Dodo live mode (human KYC checkpoint first): flip `DODO_PAYMENTS_ENVIRONMENT=live_mode`, verify one real $29 Pro checkout with your own card, refund it, confirm webhook + entitlement + churn simulation. |
| **P14-T2** | Onboarding lifecycle: welcome email, first-scan nudge, weekly digest (Resend; DNT-aware). |
| **P14-T3** | Launch execution assets: HN Show HN post draft, Product Hunt kit (tagline, gallery, first comment), Reddit r/netsec + r/developersIndia variants, X thread with receipt badge demo. **Human presses publish.** |
| **P14-T4** | Feedback loop: `docs/objections.md` from HN/Reddit critique (per the 400 QA Q11 protocol: never argue, log, benchmark, reply with commits); PostHog funnel review (cli_copied → first green scan → signup → paid). |
| **P14-T5** | Usage metering live: overage events to Dodo `/events/ingest` (event_id `scan_${scanRunId}`, UTC window −1h/+5min), spend-cap guard, usage bars in dashboard. |
| **P14-T6** | v1.2.0 release: CHANGELOG, tag, release notes; STATE.md records Phase 15 options (v2.0 enterprise vs. growth) — **decision belongs to the founder, informed by first-10-customer interviews.** |

---

## STATE.md Update Protocol (unchanged from your working system)

After every task: mark `[x]` with commit hash + gate summary → write the next task's full prompt into the **Active Next Prompt** block → respond with Completed / Next Task / Pre-Engineered Prompt → end with *"Reply `continue` to execute `<NEXT_TASK_ID>`."*

## Failure & Recovery

- Gate fails 3× → stop-verify hook halts the agent → it hands you the exact blocker + files involved. You fix or re-plan; never let it "try harder" by weakening tests.
- Wrong direction detected → `git revert` the task commit, edit the prompt in `STATE.md`, say `continue`.
- Context rot → fresh chat; the engine rehydrates from `STATE.md` + this file (both committed to the repo as `docs/BUILD_PLAN_v2.md`).
