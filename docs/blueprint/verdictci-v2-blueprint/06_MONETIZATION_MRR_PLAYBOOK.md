# Monetization & MRR Playbook — 7 Compounding Revenue Streams

**Model**: Open-core (Apache 2.0 core + `/ee/` commercial) · **MoR**: Dodo Payments · **Currency**: USD global (INR/UPI methods available via Dodo).

---

## 1. Licensing Architecture (Revenue-Enabling, Not Revenue-Blocking)

- **Core (Apache 2.0)**: scanner, CLI, GitHub Action, `@verdictci/mcp`, local SBOM export, single-org dashboard. Maximal enterprise legal approval + patent grant. This is the distribution engine — never paywall it.
- **`/ee/` (commercial)**: SAML/OIDC SSO, SCIM 2.0, 10-year CRA vault SLA, ENISA incident packs, SIEM audit drain, air-gapped license keys. Pattern proven by Infisical / Langfuse / PostHog.
- **Rule**: never relicense the core (Elasticsearch/Terraform/Redis fork lessons — foundation-backed forks are irreversible). `LICENSING_PROMISE.md` already codifies this.
- **Hygiene**: GPL-3.0 ban in CI (Dodo `BillingSDK` is GPL-3.0 — build pricing UI from MIT shadcn/ui + official `dodopayments` SDK instead).

## 2. The 7 MRR Streams

| # | Stream | Mechanics | Ramp |
|---|---|---|---|
| 1 | **Pro subscriptions** ($29/mo · $290/yr) | 10 private repos, 2,500 scans/mo, watchtower, 1-yr vault, MCP cloud credits | Month 2 |
| 2 | **Team subscriptions** ($149/mo · $1,490/yr) — *Most Popular anchor* | Unlimited users (zero seat tax), 50 repos, 20k scans/mo, org allowlists, 5-yr vault, VEX + Annex VII exports | Month 3–6 |
| 3 | **Enterprise / self-hosted** ($1,499/mo · $14,990/yr ACH/SEPA) | `/ee/` license key, SSO/SCIM, 10-yr vault, SIEM drain, SLA | Month 9+ (after 3 pilots) |
| 4 | **Metered overages** (+$0.01/scan Pro, +$0.008 Team) | Dodo Usage Meters `POST /events/ingest`, event_id `scan_${scanRunId}`, UTC timestamp within −1h/+5min window | Automatic |
| 5 | **Cloud MCP attestations** (pay-per-call) | External agents buy verified exact-commit receipts on demand | v1.2+ |
| 6 | **Vertical rule packs** ($99–299/mo add-ons) | HIPAA, PCI-DSS 4.0, DORA, FDA §524B VEX packs | v2.0 |
| 7 | **Paid pilots & implementation** (14-day paid pilot) | Enterprise onboarding for EU-selling vendors | Inbound only |

Pricing psychology anchors (from the dossier): 3 self-serve tiers convert ~14% better than 4+; annual billing lifts NRR 10–20 pts; ARPA <$10 correlates with terrible retention (5.3% keep >85% gross retention) — hence $29 floor, never $7.

## 3. Exact Dodo Payments Fee Math (Never Model Off the 4% Headline)

Fees stack by method × geography (verified formulas; effective % = fee ÷ price):

| Payment path | Formula | Example |
|---|---|---|
| US domestic card subscription | 4.0% + 0.5% sub + $0.40 = **4.5% + $0.40** | $29 → $1.71 fee = **5.88% effective** |
| International card subscription | +1.5% = **6.0% + $0.40** | $29 → $2.14 = **7.38%** · $1,490 annual → $89.80 = **6.03%** |
| International PayPal subscription | +3.0% = **9.0% + $0.40** | $29 → $3.01 = **10.38%** — nudge to cards/wallets |
| ACH one-time/annual | **1.5% capped $15** | $14,990 Enterprise annual → **$15.00 = 0.10%** — always invoice Enterprise annually via ACH/SEPA |
| Aux | $1/refund · $30/dispute · recovery free + 5% of recovered only · payouts 2×/mo (18th & 4th), free ≥$1,000 ($5 below; $25 USD SWIFT) | — |

**Actions**: default checkout to cards/wallets; Enterprise = annual ACH/SEPA invoice; blend ~5.8% in all planning (used below).

## 4. Illustrative 24-Month MRR Scenarios (Deterministic Simulation)

Assumptions: 3% monthly logo churn (B2B DevTools 2026 range 2.5–4%); +12% metered uplift from month 8; 5.8% blended Dodo fee; infra steps $0 → $45 (≥$1k MRR) → $220 (≥$5k) → 4% (> $25k).

| Month | CONSERVATIVE (slow PLG) | BASE (HN/PH hit) | UPSIDE (CRA urgency) |
|---|---|---|---|
| M3 | $171 | $350 | $547 |
| M6 | $664 | $1,503 | $2,445 |
| M9 | $1,672 | $3,741 | $6,180 |
| **M12** | **$2,944** | **$6,556** | **$12,375** |
| M15 | $4,339 | $11,514 (+1 Enterprise) | $17,893 |
| M18 | $5,658 | $15,313 | $26,073 |
| M24 | $7,960 (net $7,279) | $24,740 (net $23,085) | $42,865 (net $38,665) |

Reading: even the conservative path clears the **$3,000 MRR / 20+ paying teams** full-time-commitment signal around month 12; the base path reaches **~$25K MRR by month 24 — the "raise or bootstrap profitably" decision point** with >90% gross margin throughout.

## 5. India Founder Compliance (Dodo MoR) — Day-1 Checklist

1. **Account**: Dodo KYC/KYB (24–72h). No GSTIN → register *Individual*; with GSTIN → *Registered Entity*. Offer must be repeatable SaaS (no custom consulting invoices).
2. **GST**: once registered, file annual **LUT** → exports to the MoR stay zero-rated (else 18% IGST upfront). Dodo handles end-customer VAT/GST globally; it does NOT replace your Indian income tax/GST/FEMA books.
3. **FIRA/FIRC proof test**: before scaling, execute one small live payout → collect payout invoice + balance ledger + order breakdown + bank credit advice → verify the trail with your bank + CA as clean export evidence.
4. **RBI UPI AutoPay**: UPI subscriptions <₹15,000 create on-demand mandates; debits settle ~48h later and buyers can cancel in-app — so entitlements sync ONLY via verified webhooks (already implemented), never `return_url`.

## 6. Conversion Triggers (What Actually Moves Free → Paid)

| Trigger | Mechanism | Implementation |
|---|---|---|
| 2nd private repo | Soft-gate with upgrade CTA in dashboard + CLI message | Entitlements check in api |
| Watchtower activation | First KEV match on a public repo shows "your historical releases would have been alerted" upsell | Phase 13 |
| Vault age | Receipt older than tier retention prompts retention upgrade | R2 tier helper |
| CI enforcement at org level | Team-tier org allowlists + policy-as-code | Phase 13/14 |
| EU deal blocker | "Send me your SBOM + VEX" request from a buyer → Team tier Annex VII export | Compare pages |

## 7. What NOT To Do (From the 400 Q&A Debate)

- Don't delay monetization past v0.5 — checkout ships with the product, not after.
- Don't add a 4th self-serve tier; don't per-seat price (the Team unlimited-user anchor is the differentiator vs. Snyk).
- Don't offer discounts >20% for annual; don't do free Enterprise pilots (paid 14-day pilots only).
- Don't monetize the scanner core — ever. The moat is the system-of-record retention, not gatekeeping checks.
