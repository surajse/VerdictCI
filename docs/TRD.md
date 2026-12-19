### **Technical Requirements Document (**docs/TRD.md**)**

#### **Monorepo Directory Topology (Turborepo + pnpm 9+)**

| Directory | Runtime / Framework | License | Primary Responsibility |
| :---- | :---- | :---- | :---- |
| apps/site/ | Astro 7.5 + @dualmark/cloudflare | Apache 2.0 | Marketing pages, /docs, /blog, /compare/\*, /tools/\*, /llms.txt, connected JSON-LD @graph |
| apps/web/ | Next.js 16.5.3 + Tailwind v4 + shadcn/ui | Apache 2.0 | Authenticated SaaS dashboard (/app/\*), public receipt viewer (/v/\[id\]), billing portal |
| apps/api/ | Hono 4/5 (Cloudflare Workers) | Apache 2.0 | REST API, Better Auth handler (/api/auth/\*), Dodo standardwebhooks endpoint, usage metering |
| apps/worker/ | Node.js 22 Docker (Hostinger KVM 2) | Apache 2.0 | Heavy archive SBOM parsing, Annex VII PDF exports, batch OSV/CISA KEV CVE watchtower crons |
| packages/scanner/ | Zero-bloat TypeScript (Node 22+) | Apache 2.0 | Slopsquatting verifier, AST auth/secret rules, OWASP ASI MCP auditor, CycloneDX 1.6 + Ed25519 DSSE signer |
| packages/cli/ | Node 22+ CLI (verdictci) | Apache 2.0 | npx verdictci check \| attest \| verify \| init \| login |
| packages/mcp-server/ | MCP stdio / HTTP (@verdictci/mcp) | Apache 2.0 | Workspace-confined verification tools for Antigravity, Claude Code, Codex, and Cursor |
| packages/db/ | Drizzle ORM 0.45.x + Neon Postgres | Apache 2.0 | Schema, migrations, Better Auth generated schema, pooled/HTTP DB clients |
| ee/ | TypeScript Commercial Modules | Commercial | SAML SSO (@better-auth/sso), SCIM 2.0, ENISA 24h packs, SIEM audit drain, Dodo license gate |
| video/ | Remotion + Playwright + Kokoro-82M | Apache 2.0 | Version-controlled programmatic 75s product demo video & social cutdowns |
| .agents/ | Google Antigravity 2 Harness | Apache 2.0 | mcp_config.json, hooks.json, rules/, skills/continue-engine/SKILL.md |

#### **Core PostgreSQL Schema (**packages/db/src/schema.ts **— Drizzle ORM 0.45.x)**

```ts
import {
  pgTable, text, integer, timestamp, boolean, jsonb, uniqueIndex, index
} from "drizzle-orm/pg-core";

// Better Auth core tables (user, session, account, verification, organization, member)
// are generated via `npx auth@latest generate --output packages/db/src/auth-schema.ts`
// and include `dodoCustomerId` added automatically by `@dodopayments/better-auth`.

export const repositories = pgTable("repositories", {
  id: text("id").primaryKey(), // ulid
  organizationId: text("organization_id").notNull(),
  provider: text("provider").notNull().default("github"), // github | gitlab | bitbucket | local
  fullName: text("full_name").notNull(), // e.g., "acme/payments-api"
  isPrivate: boolean("is_private").notNull().default(true),
  defaultBranch: text("default_branch").notNull().default("main"),
  craClassification: text("cra_classification").notNull().default("default"), // default | class_1 | class_2 | critical
  policyJson: jsonb("policy_json").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  uniqueIndex("repos_org_fullname_idx").on(t.organizationId, t.fullName),
]);

export const scanRuns = pgTable("scan_runs", {
  id: text("id").primaryKey(), // ulid -> also powers public /v/[id] when isPublicReceipt=true
  organizationId: text("organization_id").notNull(),
  repositoryId: text("repository_id").references(() => repositories.id, { onDelete: "cascade" }).notNull(),
  commitSha: text("commit_sha").notNull(),
  prNumber: integer("pr_number"),
  verdict: text("verdict").notNull(), // PASS_WITH_EVIDENCE | WARN | BLOCK
  readinessScore: integer("readiness_score").notNull(), // 0..100 deterministic
  criticalCount: integer("critical_count").notNull().default(0),
  highCount: integer("high_count").notNull().default(0),
  mediumCount: integer("medium_count").notNull().default(0),
  rulesVersion: text("rules_version").notNull(),
  durationMs: integer("duration_ms").notNull(),
  isPublicReceipt: boolean("is_public_receipt").notNull().default(false),
  dsseEnvelopeJson: jsonb("dsse_envelope_json"), // Ed25519 signed receipt payload
  sbomStorageKey: text("sbom_storage_key"), // Cloudflare R2 key for CycloneDX 1.6 JSON
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("scans_org_created_idx").on(t.organizationId, t.createdAt),
  index("scans_repo_sha_idx").on(t.repositoryId, t.commitSha),
]);

export const findings = pgTable("findings", {
  id: text("id").primaryKey(),
  scanRunId: text("scan_run_id").references(() => scanRuns.id, { onDelete: "cascade" }).notNull(),
  organizationId: text("organization_id").notNull(),
  ruleId: text("rule_id").notNull(), // e.g., VCI-DEP-001, VCI-ASI-004
  category: text("category").notNull(), // slopsquat | auth | secret | mcp_poison | cra_sbom
  severity: text("severity").notNull(), // CRITICAL | HIGH | MEDIUM | LOW
  evidenceLevel: text("evidence_level").notNull(), // L0_PATTERN | L1_AST | L2_REGISTRY
  filePath: text("file_path").notNull(),
  lineNumber: integer("line_number"),
  redactedMessage: text("redacted_message").notNull(),
  fixPrompt: text("fix_prompt").notNull(), // Copyable Antigravity/Claude remediation prompt
  cweId: text("cwe_id"),
  owaspAsiId: text("owasp_asi_id"), // ASI01..ASI10
  status: text("status").notNull().default("open"), // open | suppressed | resolved
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("findings_scan_sev_idx").on(t.scanRunId, t.severity),
]);

export const sbomComponents = pgTable("sbom_components", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  repositoryId: text("repository_id").references(() => repositories.id, { onDelete: "cascade" }).notNull(),
  releaseTag: text("release_tag").notNull(),
  purl: text("purl").notNull(), // pkg:npm/next@16.5.3
  componentType: text("component_type").notNull(), // library | ai_sdk | mcp_server | agent_skill
  licenseSpdx: text("license_spdx"),
  sha256: text("sha256"),
  activeKevCve: text("active_kev_cve"), // Populated by 24h CRA Watchtower
  vexStatus: text("vex_status").default("under_investigation"), // affected | not_affected | fixed
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("sbom_purl_idx").on(t.purl), // Sub-second reverse-CVE lookup across historical releases
  index("sbom_org_repo_idx").on(t.organizationId, t.repositoryId),
]);

export const orgSubscriptions = pgTable("org_subscriptions", {
  organizationId: text("organization_id").primaryKey(),
  dodoCustomerId: text("dodo_customer_id").notNull(),
  dodoSubscriptionId: text("dodo_subscription_id").unique(),
  planTier: text("plan_tier").notNull().default("community"), // community | pro | team | enterprise
  status: text("status").notNull().default("active"), // active | past_due | on_hold | paused | cancelled
  pastDueEndsAt: timestamp("past_due_ends_at", { withTimezone: true }),
  includedScansPerCycle: integer("included_scans_per_cycle").notNull().default(500),
  scansUsedThisCycle: integer("scans_used_this_cycle").notNull().default(0),
  eeLicenseKeyHash: text("ee_license_key_hash"), // For self-hosted /ee/ validation
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const dodoWebhookEvents = pgTable("dodo_webhook_events", {
  webhookId: text("webhook_id").primaryKey(), // Idempotency key from Dodo `webhook-id` header
  eventType: text("event_type").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const apiKeys = pgTable("api_keys", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  keyPrefix: text("key_prefix").notNull(), // vci_live_xxxx
  keyHash: text("key_hash").notNull().unique(), // SHA-256 hash; raw key shown once
  scopes: jsonb("scopes").notNull(), // ["scans:write", "sbom:read", "mcp:verify"]
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
```

#### **API, Webhook, and Usage Metering Security Contract**

Mount Better Auth with @dodopayments/better-auth (enabling createCustomerOnSignUp, slug-mapped checkout(), portal(), usage(), and webhooks()) under /api/auth/\*  
. On your webhook handler, validate webhook-id, webhook-timestamp, and webhook-signature via standardwebhooks against the **exact raw request bytes** prior to JSON parsing, return 200 OK immediately after recording webhook-id in dodoWebhookEvents, and update access strictly on subscription.active, subscription.renewed (inspecting service_periods rather than assuming every payment.succeeded extends service  
), subscription.past_due, subscription.on_hold, subscription.plan_changed, and subscription.cancelled  
. For metered scan overages beyond a plan's monthly threshold, batch events to POST https\://live.dodopayments.com/events/ingest (test.dodopayments.com in staging) with a unique event_id (scan_${scanRunId}), customer_id, event_name: "verdict.scan", and an ISO 8601 UTC timestamp within Dodo's strict acceptance window (-1 hour to +5 minutes)  
.

#### **One-Command Workspace Scaffold &** .zip **Packaging Script (**bootstrap-verdictci.sh**)**

Run this script locally (macOS/Linux/WSL) to create the full monorepo skeleton, .gitignore, .env.example, and blueprint stubs ready for pasting Sections 5–9 (or let Antigravity populate every file directly from this report) and automatically generate verdictci-blueprint-mvp.zip:

```sh
#!/usr/bin/env bash
set -euo pipefail

PROJECT="verdictci"
mkdir -p "$PROJECT"/{apps/{site,web,api,worker},packages/{scanner,cli,mcp-server,db},ee,video,docs,.agents/{rules,hooks,skills/continue-engine},.github/workflows}
cd "$PROJECT"

git init -b main
cat << 'EOF' > .gitignore
node_modules/
.env
.env.*
!.env.example
dist/
.next/
.astro/
.wrangler/
coverage/
*.zip
EOF

cat << 'EOF' > .env.example
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/verdictci?sslmode=require"
BETTER_AUTH_SECRET="replace-with-32-byte-random-hex"
BETTER_AUTH_URL="http://localhost:3000"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
DODO_PAYMENTS_API_KEY="dodo_test_replace_me"
DODO_PAYMENTS_WEBHOOK_KEY="whsec_replace_me"
DODO_PAYMENTS_ENVIRONMENT="test_mode"
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""
RESEND_API_KEY=""
POSTHOG_KEY=""
SENTRY_DSN=""
TURNSTILE_SITE_KEY=""
TURNSTILE_SECRET_KEY=""
EOF

touch AGENTS.md STATE.md GUARDRAILS.md DESIGN.md LICENSE ee/LICENSE.enterprise
touch docs/PRD.md docs/TRD.md .agents/mcp_config.json .agents/hooks.json
touch .agents/skills/continue-engine/SKILL.md

cd ..
zip -r "${PROJECT}-blueprint-mvp.zip" "$PROJECT" -x "${PROJECT}/.git/*"
echo "Created ${PROJECT}/ workspace and ${PROJECT}-blueprint-mvp.zip"
```


---

## **4. Full Free Commercial Tech Stack Architecture & Hostinger VPS Scale Bridge**

Most "$0 SaaS stack" tutorials carry **three production landmines** in late 2026. First, **Vercel Hobby ($0) strictly prohibits commercial use**—running a revenue-generating SaaS on Hobby violates Vercel's fair-use terms, forcing an immediate upgrade to Pro at **$20/month per developer seat**  
. Second, **Supabase Free pauses databases after 7 days of inactivity** and caps you at 2 active projects and 500 MB  
. By contrast, **Neon Serverless Postgres Free** (acquired by Databricks in 2025; free storage doubled in October 2026) includes **100 projects, 1 GB storage per project, 10 instant copy-on-write branches per project, and 100 CU-hours/project (\~400 active hours/month at 0.25 CU)**—suspending idle compute after 5 minutes and automatically reactivating in a few hundred milliseconds without ever pausing your database  
. Third, while **Cloudflare Workers Free explicitly permits commercial use** (100,000 dynamic requests/day plus **unlimited static assets and bandwidth**), it imposes a tight **10 ms CPU time limit per invocation** (and a hard 128 MB memory limit on all plans), which dynamic Next.js SSR via OpenNext frequently spikes past on cold renders (Error 1102)  
.  
The optimal late-2026 **$0 commercial architecture** resolves every constraint cleanly. Deploy **marketing, docs, blog, and programmatic SEO** as static HTML using **Astro 7.5** (zero default client JS runtime, native Cloudflare workerd support introduced in Astro 6, unlimited free static requests on Cloudflare Workers Static Assets  
) wrapped with Dodo Payments' Apache 2.0 @dualmark/cloudflare AEO middleware  
. Run your **edge API and webhook endpoints** on **Hono 4/5** (under 14 kB in the hono/tiny preset, comfortably staying below 10 ms CPU on Workers Free  
) backed by **Cloudflare Hyperdrive** (100,000 queries/day free) for Postgres connection pooling  
. Run the authenticated **Next.js 16.5.3** dashboard leaning on cached/static shells and client data fetching against Hono—upgrading to **Cloudflare Workers Paid ($5/month flat)** the moment your first Pro subscriber signs up, which lifts the CPU cap 3,000x to 30 seconds and includes 10 million requests/month  
. Finally, bridge heavy Dockerized workloads (\>128 MB RAM archive scanning, PDF generation, and batch CVE watchtower crons) to a **Hostinger KVM 2 VPS** orchestrated via **Hostinger MCP**  
.  
![][image3]

### **Complete Verified Late-2026 Free-Tier & Scale-Up Stack Matrix**

| Architecture Layer | Selected Tool & Verified Dec 2026 Version | Free Tier Allowance & Commercial Policy | Exact Free-Tier Bottleneck / Headroom | First Paid Upgrade Step |
| :---- | :---- | :---- | :---- | :---- |
| **Marketing, Docs, Blog & GEO** | **Astro 7.5.2** (Astro 6+ native Cloudflare workerd) + @dualmark/cloudflare (Apache 2.0) 94 | **$0** on Cloudflare Workers Static Assets; **Commercial OK**; unlimited static requests & bandwidth, 500 builds/mo, 20,000 files 208 | 500 builds/mo (\~16 deploys/day) 208 | Cloudflare Workers Paid: **$5/mo** (Pro $20/mo annual for 5,000 builds if needed) 208 |
| **App Frontend + Edge API** | **Next.js 16.5.3** (patched Dec 15–17, 2026 advisories) 162 + **Hono 4.13.27 / 5.0.3** 231 | **$0** on Cloudflare Workers Free; **Commercial OK**; 100,000 req/day, 10 ms CPU/req, 128 MB RAM 208 | \~**2,500 DAU** (@ 40 API req/DAU/day) or dynamic SSR \>10 ms CPU spikes 226 | **Cloudflare Workers Paid $5/mo** (10M req/mo, 30s default CPU limit) 208 |
| **Primary Database & Migrations** | **Neon Serverless Postgres** + **Drizzle ORM 0.45.x** + **Cloudflare Hyperdrive** 165 | **$0**; 100 projects, **1 GB storage/project**, 10 instant branches, 100 CU-hrs/mo; wakes in ms (never pauses) 171 | \~**500,000 scan rows** (@ 2 KB/row) & **400 active hrs/mo** (\~13.3 hrs/day @ 0.25 CU) 212 | **Neon Launch**: $0 base, metered **$0.106/CU-hr + $0.35/GB-mo** (\~$15/mo typical) 173 |
| **Auth, Orgs, SSO & SCIM** | **Better Auth v1.7.30** (MIT) + @dodopayments/better-auth **v1.6.7** 83 | **$0 forever** (MIT library stored inside your own Neon Postgres; zero per-MAU fee) 239 | Bounded only by your Postgres compute & storage 239 | **$0** (in-app; optional Better Auth Infra $20/mo if desired) 196 |
| **Payments, Billing & Global Tax** | **Dodo Payments** (dodopayments v2.66.0 + standardwebhooks) 97 | **$0/mo fixed fee**; pay-as-you-transact MoR across 220+ countries 7 | None (no monthly minimum) 109 | Stacked fees: 4.5%+$0.40 US sub; 6.0%+$0.40 Intl card sub; 1.5% capped $15 ACH 7 |
| **Rate Limiting & Hot Cache** | **Upstash Redis** 215 | **$0**; 256 MB storage, **500,000 commands/mo** 241 | \~**1,111 DAU** (@ 15 Redis ops/DAU/day) — **First free-tier bottleneck!** Cache only rate limits & hot auth tokens | Pay-as-you-go (\~$5–$10/mo at early scale) |
| **Object Storage (SBOMs/PDFs)** | **Cloudflare R2** *(Strict no-card fallback: Upstash Blob Free 1 GB)* 242 | **$0** monthly allowance: 10 GB storage, 1M Class A writes, 10M Class B reads, **$0 egress** 234 | **Requires card pre-auth to activate R2** 215 ; 10 GB storage cap | $0.0185/GB-mo (starting Jan 1, 2027) 234 , $4.50/M writes, $0.36/M reads, $0 egress 245 |
| **Background Jobs & Queues** | **Cloudflare Queues** + **Inngest** 234 | CF Queues: 10,000 ops/day free 234 ; Inngest: **50,000 executions/mo** free 241 | 10k queue ops/day or 50k workflow runs/mo | Included in CF Workers Paid ($5/mo for 1M ops) 234 |
| **Transactional Email** | **Resend** 215 | **$0**; 3,000 emails/mo, **capped at 100 emails/day** 215 | \~**50 new signups/day** (@ 2 emails/signup: verify + welcome) | Resend Pro: **$20/mo** (50,000 emails/mo) 246 |
| **Bot & Abuse Defense** | **Cloudflare Turnstile** 206 | **$0**; **unlimited challenges**, 20 widgets, no card needed 206 | 20 widgets / 10 hostnames per widget 206 | Free covers almost all SaaS stages |
| **Analytics & Error Tracking** | **PostHog** + **Sentry Developer** 81 | PostHog: **1M events/mo** free 81 ; Sentry: **5,000 errors/mo** (1 user, CLI + MCP) 248 | PostHog \~**20,000 MAU** (@ 50 events/MAU); Sentry 5k errors/mo | PostHog PAYG ($0.000198/event) 81 ; Sentry Team **$26–$29/mo** (50k errors) 248 |
| **CI/CD, Linting & Testing** | **GitHub Actions** + **Biome v2.6.11** + **Vitest v4.1** + **Playwright v1.66** 166 | **$0**; **unlimited free Actions minutes on public OSS repos** (2,000 min/mo private) 191 | 2,000 Linux min/mo on private repos | Public core repo stays **$0 forever** 251 |
| **Heavy Compute / Docker Bridge** | **Hostinger KVM 2 VPS** (managed via **Hostinger MCP** & deploy-on-vps Action) 210 | Optional Day 0 (start $0 on Cloudflare); activate once MRR ≥$100 or for heavy Docker workers | 2 vCPU AMD EPYC, 8 GB RAM, 100 GB NVMe, 8 TB transfer 236 | **₹779–₹799/mo** ($8.79–$8.99/mo) on 24-mo prepaid promo (+18% GST in India); renews at ₹1,199/mo ($14.99/mo) 210 |

### **Hostinger VPS Bridge: Sizing, Renewal Economics, and MCP Automation**

Hold off purchasing a Hostinger VPS until after v0.1 ships, because Cloudflare Workers, Neon Postgres, and GitHub Actions let you validate demand and collect first revenue at **$0 fixed monthly burn** (outside a \~$10–$12/year domain). Once VerdictCI needs workloads that exceed Cloudflare Workers' 128 MB memory cap—such as parsing large enterprise tarball SBOMs, generating Annex VII PDFs, running batch OSV/KEV CVE watchtower crons, or rendering Remotion demo videos—**Hostinger KVM 2 VPS** offers standout value  
.  
Skip Shared Hosting (no root access or Docker  
) and skip KVM 1 (4 GB RAM risks out-of-memory errors during Docker builds  
). **KVM 2** (2 vCPU AMD EPYC, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth, free weekly backups + 1 snapshot, India datacenter measuring \~8 ms latency from Pune in independent cart tests) costs **₹779–₹799/mo ($8.79–$8.99/mo)** on a 24-month prepaid sale term before 18% GST, renewing at **₹1,199/mo ($14.99/mo)**—note that Hostinger requires upfront term payment with no hourly billing and shares vCPU capacity under sustained peak loads  
. Upgrade via 1-click vertical scaling to **KVM 4** (4 vCPU, 16 GB RAM, 200 GB NVMe, ₹1,099/mo promo, renews ₹2,399/mo) once running multiple concurrent Docker scan workers  
. Manage VPS firewalls (allowing only SSH keys and ports 80/443; never exposing Postgres ports publicly  
), DNS records (A, CNAME, SPF, DKIM, DMARC), and container lifecycles through **Hostinger MCP** (https\://mcp.hostinger.com OAuth or local @hostinger/mcp with HOSTINGER_API_TOKEN) paired with Hostinger's official hostinger/deploy-on-vps GitHub Action for automated CI container redeploys  
.
