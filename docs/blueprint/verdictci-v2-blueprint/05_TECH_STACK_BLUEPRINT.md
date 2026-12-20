# Full Free Tech-Stack Blueprint & Wiring Guide

**Principle**: $0 fixed monthly burn until revenue forces upgrades. Every service below explicitly permits commercial use on its free tier (verified in the original research dossier, Dec 2026). The only unavoidable cost pre-revenue is the domain (~$10–12/yr).

---

## 1. The Stack Matrix (Layer → Tool → Free Tier → First Paid Step)

| # | Layer | Tool (verified late-2026) | Free tier & commercial policy | Exact bottleneck | Upgrade trigger & cost |
|---|---|---|---|---|---|
| 1 | Marketing/docs/blog | **Astro 7.5** SSG on **Cloudflare Workers Static Assets** + `@dualmark/cloudflare` (Apache 2.0, serves Markdown twins to AI crawlers) | $0; unlimited static requests & bandwidth; 500 builds/mo; 20k files | 500 builds/mo (~16 deploys/day) | Workers Paid **$5/mo** |
| 2 | Edge API | **Hono 4/5** (tiny preset <14 kB) on **Cloudflare Workers Free** | $0; 100k req/day; 10 ms CPU; 128 MB RAM | ~2,500 DAU or SSR CPU spikes | Workers Paid **$5/mo** (10M req, 30s CPU) |
| 3 | Dashboard | **Next.js 16.5.3** (static shell + client fetch) on Cloudflare | Same as above | Dynamic SSR >10 ms | Included in Workers Paid |
| 4 | Database | **Neon Serverless Postgres** + **Drizzle ORM 0.45.x** + **Hyperdrive** (100k queries/day free) | $0; 100 projects; 1 GB/project; 10 branches; 100 CU-h/mo; wakes in ms (never pauses) | ~500k scan rows; ~13 h/day compute @0.25 CU | Neon Launch ~**$15/mo** metered |
| 5 | Auth | **Better Auth v1.7.30** (MIT) + `@dodopayments/better-auth` | $0 forever (tables in your own Postgres) | Postgres bounds only | $0 |
| 6 | Payments / MoR | **Dodo Payments** (Bengaluru; PCI DSS L1) | $0/mo; pay-per-transaction across 220+ countries; handles global VAT/GST/sales tax | None (no minimum) | Stacked fees only (file 06) |
| 7 | Rate limits / cache | **Upstash Redis** | $0; 256 MB; 500k commands/mo | **~1,111 DAU @15 ops — first real ceiling** | PAYG ~$5–10/mo |
| 8 | Object storage | **Cloudflare R2** (fallback: Upstash Blob 1 GB) | $0; 10 GB; 1M writes; 10M reads; **$0 egress** | Needs card pre-auth to activate | $0.0185/GB-mo from Jan 2027 |
| 9 | Queues / jobs | **Cloudflare Queues** (10k ops/day) + **Inngest** (50k runs/mo) | $0 | 10k ops/day | In Workers Paid $5/mo |
| 10 | Email | **Resend** | $0; 3,000/mo; **100/day cap** | ~50 signups/day (2 emails each) | Pro **$20/mo** (50k) |
| 11 | Bot defense | **Cloudflare Turnstile** | $0; unlimited challenges; 20 widgets | 20 widgets | Free suffices |
| 12 | Product analytics | **PostHog** (1M events/mo) behind first-party `/ingest` | $0 | ~20k MAU @50 events | PAYG $0.000198/event |
| 13 | Error tracking | **Sentry Developer** | $0; 5k errors/mo; CLI + MCP | 5k errors | Team **$26–29/mo** |
| 14 | CI/CD | **GitHub Actions** (public repo = unlimited minutes) + **Biome** + **Vitest** + **Playwright v1.66** | $0 forever on public OSS | 2,000 min/mo if repo goes private | Stay public |
| 15 | Heavy compute | **Hostinger KVM 2** VPS via **Hostinger MCP** | Not needed Day 1 | >128 MB jobs: tarball SBOM parsing, Annex VII PDFs, watchtower batches, Remotion renders | **₹779–799/mo** promo (renews ₹1,199); 2 vCPU EPYC, 8 GB, 100 GB NVMe, 8 TB |

**Landmines the dossier verified — do not trip them**:
- ❌ Vercel Hobby prohibits commercial use (Pro = $20/mo/seat) → use Cloudflare instead.
- ❌ Supabase free pauses DBs after 7 days idle, 2 projects, 500 MB → Neon instead (never pauses; wakes in ~ms).
- ⚠️ Workers Free = 10 ms CPU/invocation → Hono tiny preset + static shells; OpenNext SSR often breaches this (Error 1102).
- ⚠️ R2 activation requires card pre-auth (no charge) — do it once, forget it.
- ⚠️ Hostinger: 24-month prepaid promo price, upfront payment, no hourly billing; KVM 1 (4 GB) OOMs during Docker builds — start at KVM 2; SSH keys only; never expose Postgres ports.

---

## 2. Wiring Guide (Exact Order — Phase 12 of the build plan)

### Step 1 — Neon (15 min)
1. neon.tech → create project `verdictci-prod` (region: AWS us-east-2 or eu-central-1 for EU lean).
2. Copy connection string → `DATABASE_URL` in `.env` and Cloudflare secrets.
3. `pnpm drizzle-kit push` (packages/db) — schema goes live; create a branch first (`verdictci-staging`) to test migrations copy-on-write, never migrate prod blind.
4. Create Better Auth tables: `npx auth@latest generate --output packages/db/src/auth-schema.ts` → push.

### Step 2 — Cloudflare (30 min)
1. `wrangler login` → account → create Workers: `verdictci-api` (from `apps/api`, add Hyperdrive binding → Neon), `verdictci-site` (static assets from `apps/site/dist`).
2. Secrets: `wrangler secret put DATABASE_URL / BETTER_AUTH_SECRET / DODO_PAYMENTS_* / R2_* / VERDICTCI_SIGNING_PRIVATE_KEY`.
3. R2: create bucket `verdictci-vault` → bind to api + worker.
4. Domains: `verdictci.com` + `app.verdictci.com` (web) + `api.verdictci.com` (routes); DNS on Cloudflare (also set SPF/DKIM/DMARC for Resend).
5. Deploy: `pnpm --filter @verdictci/api deploy && pnpm --filter @verdictci/site deploy` (exact commands per wrangler.toml — agent verifies with context7 first).

### Step 3 — Dodo Payments (45 min)
1. dodopayments.com → sign up (KYC/KYB 24–72h; Individual without GSTIN, or Registered Entity with GSTIN).
2. Test mode → create products: **Pro Monthly $29**, **Pro Annual $290**, **Team Monthly $149**, **Team Annual $1,490** → copy price IDs into `DODO_PRODUCT_*`.
3. Webhook endpoint: `https://api.verdictci.com/api/v1/billing/webhooks/dodo` → events: the 6 `subscription.*` types → copy signing key (`whsec_…`).
4. **Set `subscription_period` = 20 years (240 months)** — the known Dodo gotcha (GUARDRAILS §3).
5. Enable Customer Portal; keep environment in `test_mode` until Phase 14 go-live.

### Step 4 — npm publish (30 min)
1. npmjs.com → create org `verdictci` → enable 2FA.
2. GitHub repo → Settings → Secrets: `NPM_TOKEN` (automation token) + `PROVENANCE` (enable provenance in workflow).
3. Tag `v1.0.0` → `release.yml` publishes `verdictci` + `@verdictci/cli` + `@verdictci/mcp` with **SLSA Level 3 provenance**.
4. Verify: `npx verdictci@latest check` on a fresh machine.

### Step 5 — Hostinger KVM 2 (only at Phase 13 / MRR ≥ $100)
1. Buy KVM 2 (India datacenter ~8 ms from Pune; 24-mo promo). Install Docker rootless + compose (files already in `apps/worker/`).
2. **Hostinger MCP**: OAuth at `https://mcp.hostinger.com` (or local `npx -y @hostinger/mcp` with `HOSTINGER_API_TOKEN`) → run read-only `audit-vps` first → firewall (SSH keys; open 80/443 only) → deploy worker container.
3. Cron: Watchtower OSV/KEV sync every 6h; full historical sweep daily 02:00 IST.

### Step 6 — Observability
1. Sentry project → `SENTRY_DSN` secret. 2. PostHog → `NEXT_PUBLIC_POSTHOG_KEY`, host `/ingest` first-party proxy (DNT/GDPR-aware helper already in `apps/api/src/telemetry.ts`). 3. GitHub branch protection on `main` (require CI green).

---

## 3. Environment Variables (complete, from audited `.env.example`)

```bash
DATABASE_URL=                     # Neon postgres://…?sslmode=require
BETTER_AUTH_SECRET=               # 32-byte random hex
BETTER_AUTH_URL=https://app.verdictci.com
GITHUB_CLIENT_ID= / GITHUB_CLIENT_SECRET=
GITHUB_APP_ID= / GITHUB_APP_PRIVATE_KEY_BASE64= / GITHUB_WEBHOOK_SECRET=
DODO_PAYMENTS_API_KEY=            # dodo_test_… until go-live
DODO_PAYMENTS_WEBHOOK_SECRET=     # whsec_…
DODO_PAYMENTS_ENVIRONMENT=test_mode
DODO_PRODUCT_PRO_MONTHLY= / DODO_PRODUCT_TEAM_MONTHLY=
UPSTASH_REDIS_REST_URL= / UPSTASH_REDIS_REST_TOKEN=
R2_ACCOUNT_ID= / R2_ACCESS_KEY_ID= / R2_SECRET_ACCESS_KEY= / R2_BUCKET_NAME=verdictci-vault
RESEND_API_KEY= / SENTRY_DSN=
NEXT_PUBLIC_POSTHOG_KEY= / NEXT_PUBLIC_POSTHOG_HOST=/ingest
VERDICTCI_SIGNING_PRIVATE_KEY=    # base64 PKCS8 Ed25519
VERDICTCI_SIGNING_KEY_ID=vci-2026-01
```

## 4. Cost Model Summary

| MRR | Stack spend | Notes |
|---|---|---|
| $0 → $1K | **$0–5/mo** | Everything free; Workers Paid at first Pro subscriber |
| $1K → $5K | ~$45/mo | + Neon Launch, Resend Pro, R2 usage |
| $5K → $25K | ~$220/mo | + KVM 2, Sentry Team, Upstash PAYG |
| >$25K | ~4% of revenue | Scale vertically (KVM 4) before horizontally |

Gross margin stays **>90%** at every stage — the deterministic, zero-LLM-inference core makes this structural, not aspirational.
