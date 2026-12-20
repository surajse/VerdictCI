# 14-Day Launch Checklist (Hour-by-Hour for the First Two Days)

> Print this. The build is done; **distribution is the only remaining risk**. Rule from the 400 QA: cap polishing at 20% of time; ship on Day 14 regardless.

---

## Day 1 (Merge & Claim — ~3 hours total)

- [ ] **Hour 1 — Merge the chain** (from `01_AUDIT_REPORT.md` §6): `feat/gap-05-api-db-wiring` → default → `main`; push; set `main` as default branch. Confirm GitHub Actions goes green (build+typecheck+63 tests+license).
- [ ] **Hour 2 — Claim namespaces** (all free): npm org `verdictci` + reserve `verdictci` & `@verdictci/cli` & `@verdictci/mcp`; GitHub org `verdictci`; check `verdictci.com`/`.dev` at a registrar and buy (≈$10–12/yr — the only mandatory spend).
- [ ] **Hour 3 — Accounts**: Neon (project `verdictci-prod`), Cloudflare (add domain), Dodo (start KYC — clears in 24–72h), Resend, PostHog, Sentry, Search Console (verify domain).

## Day 2 (Live infrastructure — with the agent: paste P12-T3 → T5 prompts)

- [ ] Neon migrations tested on a branch → pushed to prod (`drizzle-kit push`).
- [ ] Ed25519 keypair generated; public key published; private key in Cloudflare secrets only.
- [ ] `apps/api` deployed to Workers (Hyperdrive → Neon) — `GET /api/v1/health` = `{"status":"ok"}` on `api.verdictci.com`.
- [ ] `apps/site` live on `verdictci.com` with `/llms.txt` + AEO markdown twins; DNS + SSL green.
- [ ] Smoke script green against production URLs.

## Days 3–5 (Publish & Productize — P12-T6 → T8)

- [ ] npm publish via `release.yml` with SLSA provenance; `npx verdictci@latest check` verified on a clean machine + a throwaway repo.
- [ ] GitHub Action marketplace listing live ("VerdictCI Security — AI Supply-Chain Firewall"); test on a demo repo; sticky PR comment + badge working.
- [ ] README rewritten as product README; CHANGELOG v1.0.0; tag `v1.0.0`.
- [ ] Landing polish per DESIGN.md; screenshots; JSON-LD `@graph` connected; sitemap submitted in GSC.
- [ ] **Dogfood**: install the Action on ALL your own public repos; badges in every README.

## Days 6–9 (Story & Assets)

- [ ] Demo video rendered (script: file 13); ungated on homepage; YouTube unlisted→public at launch.
- [ ] Flagship blog post live (file 09) + shared to your own networks once (soft signal).
- [ ] Show HN draft: title ≤80 chars, 5-sentence first comment (what it is, why now, the 45%/43% hooks, Apache 2.0, what you'd love feedback on).
- [ ] Product Hunt kit: tagline, 5 gallery images (terminal BLOCK, PR comment, receipt page, pricing, badge), first-comment story.
- [ ] Objections doc ready (`docs/objections.md`) — you will NOT argue on HN; you will log, benchmark, and reply with commits.

## Days 10–12 (Beta Circle — 10 Humans)

- [ ] DM/email 10 developers you know with agent-heavy repos: free help installing the Action; ask for the ONE thing that annoyed them.
- [ ] Fix the top 3 annoyances only. Ship `v1.0.1`.
- [ ] Confirm Dodo test-mode checkout → webhook → entitlement works E2E.

## Days 13–14 (LAUNCH)

- [ ] **Day 13**: Publish blog + demo video publicly; X/Twitter thread with the receipt badge story; r/developersIndia + r/netsec posts (localized tone each).
- [ ] **Day 14, ~9–10 AM EST**: Show HN. Then Product Hunt (12:01 AM PT). Stay in the comments all day — every technical objection gets a log entry and, where valid, a same-day commit.
- [ ] Evening: first PostHog funnel read (cli_copied → first green scan → signup). Post the numbers somewhere public (build-in-public compounding).

## Post-Launch Cadence (Weeks 3–6)

- One blog post/week (calendar in file 08) · reply to every GitHub issue <24h · 5 user conversations/week (Mom Test questions only) · weekly Friction Review (Sentry + PostHog drop-offs + objections.md) before opening Antigravity.
- **Kill/expand criteria** (locked in advance, from the 400 QA): <50 external repos installed and <5 paid upgrades within 90 days → pivot headline from CRA compliance to pure slopsquatting/auth-invariant protection. ≥$3K MRR at <4% churn → go full-time.

## Metrics Dashboard (Check Fridays)

| Metric | Source | Green at Day 30 |
|---|---|---|
| Weekly active external repos | GitHub App installs + CLI events | ≥40 |
| `npx` → completed first scan | PostHog | ≥60% |
| Public receipts created | DB | ≥15/week |
| Paid conversions | Dodo | ≥1 (yes, one — proof of life) |
| HN/Reddit objections logged | objections.md | 100% responded with commits or scheduled fixes |
