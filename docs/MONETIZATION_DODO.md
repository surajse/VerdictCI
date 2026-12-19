## **2. Open-Source Licensing, MRR Monetization Engine, and Dodo Payments Architecture**

Selecting the right open-source license on Day 0 protects both developer velocity and long-term enterprise value. The 2021–2025 infrastructure relicensing wave demonstrated a durable structural lesson: **switching away from an OSI-approved license after adoption sparks foundation-backed forks that later reversals do not reverse**  
. When Elasticsearch moved from Apache 2.0 to SSPL/Elastic License (January 2021), OpenSearch launched under the Linux Foundation and scaled past 3,300 contributors; Elastic's August 2024 addition of AGPLv3 did not pull adopters back  
. When HashiCorp shifted Terraform from MPL 2.0 to BSL 1.1 (August 2023), OpenTofu formed within weeks and approached 10 million downloads before IBM acquired HashiCorp for $6.4 billion  
. When Redis moved from BSD to RSALv2/SSPL (March 2024), the Linux Foundation's Valkey fork reached 83% large-enterprise testing or production adoption in a 2025 Percona survey, even after Redis added AGPLv3 as a third option in Redis 8 on May 1, 2025  
. Likewise, Cal.com moved its production codebase closed-source in April 2026 after v6.2 AGPL (leaving only the personal-use MIT fork cal.diy), immediately creating space for open-source challengers  
.

### **Open-Source & Source-Available License Comparison Matrix**

| License | OSI-Approved Open Source? | Explicit Patent Grant & Retaliation? | Closes Cloud / SaaS Cloning Loophole? | Enterprise Legal Adoption Friction | 2026 Strategic Examples | Fit for VerdictCI |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **MIT** | Yes 79 | No (implicit only) 79 | No 79 | **Lowest** (minimal legal review) 79 | PostHog OSS, Langfuse, Infisical core, Better Auth 25 | Strong, but lacks explicit patent retaliation & trademark guardrails |
| **Apache 2.0** | Yes 79 | **Yes** (explicit patent grant + retaliation + trademark exclusion) 79 | No 80 | **Very Low** (enterprise & foundation standard) 79 | Kubernetes, vLLM, Mem0, IBM ContextForge, agentgateway 56 | **BEST FOR CORE** (cli/, scanner/, mcp/, community web) |
| **AGPLv3** | Yes 77 | Yes 79 | **Yes** (Section 13 network copyleft triggers on modifications) 77 | **High** (many enterprises ban AGPL dependencies internally) 79 | Grafana, Archestra, Redis 8 option, Elastic option 57 | **Reject for CLI/SDK** (blocks enterprise CI adoption); viable only for standalone SaaS |
| **BSL 1.1** (Business Source License) | **No** (source-available; converts to OSS after set term) 75 | Depends on change license | Yes (restricts competing production hosting) 86 | **Medium–High** (misleading to label "open source") 84 | HashiCorp Terraform/Vault, Sentry 75 | **Reject for Day 1** (suppresses GitHub viral adoption) |
| **SSPL / Elastic License 2.0** | **No** (rejected by OSI) 75 | Varies | Yes (aggressive stack disclosure) 88 | **Very High** (broad corporate & cloud legal veto) 88 | MongoDB, Elastic default binary downloads 75 | **Reject** |

### **Definitive Licensing Architecture: Apache 2.0 Core + Commercial** ee/ **Boundary + Critical Dependency Hygiene**

Structure VerdictCI using the **transparent open-core split** executed by **Infisical** (MIT core + proprietary backend/src/ee/ directory gated by a paid license key)  
, **Langfuse** (MIT core + managed cloud and self-hosted enterprise licenses)  
, and **PostHog** (MIT core + managed cloud)  
. All verification primitives—the CLI, deterministic AST/slopsquatting/MCP scanner, GitHub Action, @verdictci/mcp, local CycloneDX SBOM export, and single-org dashboard—ship under **Apache License 2.0**, maximizing frictionless enterprise legal approval while giving contributors and adopters explicit patent protection and trademark separation  
. All enterprise multi-organization governance capabilities—**SAML 2.0/OIDC SSO, SCIM 2.0 provisioning, 10-year immutable CRA Release Vault, automated 24-hour ENISA incident-pack exports, fine-grained RBAC, HMAC-chained SIEM audit drains, and offline air-gapped license validation**—live exclusively inside /ee/ under a commercial **VerdictCI Enterprise License** (ee/LICENSE.enterprise). For contributors, require a lightweight **Developer Certificate of Origin (DCO 1.1)** (Signed-off-by:) on Apache 2.0 core PRs so outside engineers face zero legal barrier, and require a formal **Contributor License Agreement (CLA)** only if an external contributor ever touches /ee/  
.  
**Critical License-Hygiene Catch**: Dodo Payments' official open-source UI library BillingSDK (dodopayments/billingsdk) and dodo-sync are licensed under **GNU GPL-3.0**  
, whereas Dodo's core client SDKs and dualmark are **Apache-2.0**  
. Because Apache 2.0 code can be incorporated into a GPL-3.0 work but GPL-3.0 source components cannot be vendored into an Apache 2.0 repository without imposing GPL-3.0 copyleft obligations on the combined frontend  
, **do NOT vendor** BillingSDK **components into your Apache 2.0 web app**. Instead, assemble clean pricing tables and usage meters from **MIT-licensed shadcn/ui** primitives wired directly to Dodo's TypeScript SDK (dodopayments) and @dodopayments/better-auth  
.

### **Seven Compounding MRR Streams & Hybrid Pricing Architecture**

Industry pricing analyses in 2026 show pure per-seat SaaS pricing eroding rapidly—one marketing consultancy's August 2026 benchmark reports pure per-seat adoption falling from **74% in 2022 to 28% in 2026**, while **hybrid models** (base subscription + usage expansion) rose to **51%** and delivered the highest median YoY growth rate (**21%**) among scaled SaaS peers  
. Similarly, ChartMogul's 2026 SaaS growth analysis finds that startups landing mid-market accounts ($300–$2,999/mo) grow **3–5x faster** than micro-ticket tools, and annual billing lifts median NRR by **10–20 percentage points** over monthly plans  
.  
VerdictCI pairs a three-tier self-serve layout (3 tiers convert \~14% better than 4+ tiers in a 200-page B2B SaaS analysis cited by SaaSHero  
) with an explicit high-anchor Enterprise strip:

| Tier | Price (Monthly / Annual "2 Months Free") | Target Buyer | Included Entitlements & Value Metric | Primary Upgrade Trigger |
| :---- | :---- | :---- | :---- | :---- |
| **Community (OSS)** | **$0** forever (Apache 2.0 self-host + Cloud Free) | Solo devs, OSS maintainers, indie builders | Unlimited public repos, 1 private repo on Cloud, 500 scans/mo, core slopsquatting + OWASP ASI checks, 7-day history | Frictionless npx install & PR badge viral loop 10 |
| **Pro** | **$29/mo** or **$290/yr** (save 2 months) | Indie founders, consultants, small AI studios | Up to 10 private repos, 2,500 verified scans/mo (+ $0.01/extra scan), continuous CVE/CRA watchtower, 1-year signed SBOM/AIBOM retention, @verdictci/mcp cloud credits | Connecting a 2nd private repo or activating automated CVE watchtower 102 |
| **Team** *(Most Popular Anchor)* | **$149/mo** or **$1,490/yr** (save 2 months) | Seed–Series B startups (5–50 devs) | **Unlimited users** (zero seat tax), 50 private repos, 20,000 scans/mo (+ $0.008/extra scan), org-wide MCP & package allowlists, 5-year CRA release vault, VEX + Annex VII PDF exports, Slack/Linear alerts | Eliminates per-seat penalty; scales automatically with CI velocity 10 |
| **Enterprise / Self-Hosted EE** | **$1,499/mo** or **$14,990/yr** (ACH/SEPA Invoice) | Regulated B2B SaaS, Fintech, EU-selling software vendors | Everything in Team + /ee/ commercial license key (cloud or VPC self-hosted), SAML 2.0/OIDC SSO + SCIM 2.0, **10-year CRA retention**, 24h ENISA incident-pack generator, SIEM/HMAC audit drain, dedicated SLA | Mandatory EU CRA Dec 2027 deadline & enterprise procurement 5 |

Three supplemental expansion streams lift NRR toward the 118% enterprise median (SaaS Capital 2025  
): **(5) Metered Overages & Credit Packs** via Dodo Payments Usage-Based Billing (POST /events/ingest) for extra AI deep-triage audits  
; **(6) Pay-Per-Call Cloud MCP Attestations** where external coding agents purchase verified exact-commit receipts on demand  
; and **(7) Vertical Compliance Rule Packs & Implementation Pilots** (HIPAA, PCI-DSS 4.0, DORA, FDA §524B VEX packs as $99–$299/mo add-ons)  
.

### **Dodo Payments Economics, Stacked Fee Math, and 24-Month MRR Scenarios**

Dodo Payments (founded 2024 in Bengaluru, India; PCI DSS Level 1 certified) acts as your global **Merchant of Record (MoR)** across 220+ countries, 80+ currencies, and 40+ local payment methods (cards, Apple Pay, Google Pay, UPI, SEPA, ACH) with **$0/month platform fee**  
. Because Dodo legally resells your product to the end customer, Dodo calculates, collects, files, and remits global VAT, GST, and US sales tax across 190+ tax jurisdictions and absorbs chargeback workflow overhead  
.  
Crucially, **never model SaaS margins off Dodo's 4% + $0.40 headline rate**—surcharges stack by payment method and geography  
. A domestic US card subscription pays 4.0% + 0.5% (subs) + $0.40 \= **4.5% + $0.40** (5.88% effective on $29); an international card subscription stacks another +1.5% \= **6.0% + $0.40** (7.38% effective on $29, dropping to 6.03% on $1,490 Team Annual); an international PayPal subscription adds +3.0% \= **9.0% + $0.40** (10.38% effective on $29—nudge buyers toward cards/wallets first); Indian domestic INR cards/UPI list 4% + INR 15 (with international fees where cross-border settlement applies); and **one-time ACH/SEPA Direct Debit** charges a flat **1.5% capped at $15 (ACH) or €15 (SEPA)**—slashing the MoR fee on a **$14,990 Enterprise Annual invoice to exactly $15.00 (0.10%)**  
. Note that ACH/SEPA on Dodo covers one-time/annual invoice payments rather than auto-recurring monthly mandates  
. Auxiliary costs are transparent: $1/refund, $30/dispute (Visa RDR $18 and Dispute Deflections $15 apply only when preventing a chargeback), recovery/dunning/smart retries are free to enable and bill **5% strictly on successfully recovered revenue**, and payouts run twice monthly (18th and 4th, $50 minimum balance, free for payouts ≥$1,000, $5 below $1,000, $25 for USD SWIFT)  
.  
To establish realistic cash-flow expectations rather than optimistic guesswork, the interactive dashboard below presents an **illustrative 24-month bottoms-up scenario simulation** grounded in December 2026 Dodo Payments fee formulas  
, 2026 B2B DevTools monthly churn ranges (2.5%–4.0%  
), +12% metered usage uplift, a 5.8% blended Dodo effective fee across cards and ACH, and step-function infrastructure costs scaling from $0 (under $1k MRR) to $45/mo ($1k–$5k MRR), $220/mo ($5k–$25k MRR), and 4% of revenue above $25k MRR.  
![][image2]

### **India Founder Tax, Export, and Payment Compliance Checklist (Dodo Payments)**

Running a global SaaS out of India requires four operational controls from Day 1:

1. **Account Type & Acceptable Use**: Dodo KYC/KYB verification clears in 24–72 working hours  
2. 109  
3. . Sole proprietors **without a GSTIN** register as Individual, whereas sole proprietors or companies **with a GSTIN** register as Registered Entity  
4. 114  
5. . Confirm your offer is strictly repeatable software/SaaS—Dodo's merchant policy excludes custom freelance, design, or manual consulting invoices  
6. 115  
7. .  
8. **Indian GST, Annual LUT, and Income Tax**: While Dodo handles end-customer VAT/GST/sales tax globally and settles your payout as a single B2B export supply, **Dodo does not replace your Indian income tax, GST, or FEMA recordkeeping**  
9. 9  
10. . Once registered under Indian GST, file an annual **Letter of Undertaking (LUT)** so your export supply to the MoR remains zero-rated rather than paying 18% IGST upfront  
11. 9  
12. .  
13. **FIRA / FIRC Payout Proof Test**: Dodo maintains separate INR domestic and global-currency wallets and payout ledgers  
14. 116  
15. . Before scaling revenue, execute **one small live payout** to your Indian bank account, collect Dodo's payout invoice, balance ledger, order breakdown, and bank credit advice, and verify with both your bank manager and Chartered Accountant (CA) that the trail supports clean **FIRA/FIRC** export evidence  
16. 116  
17. .  
18. **RBI UPI AutoPay 48-Hour Window**: Under Reserve Bank of India recurring mandate rules, UPI subscriptions under ₹15,000 create an on-demand ₹15,000 mandate (exact amount at or above ₹15,000), and actual debit settles **48 hours (+2–3 hours)** after scheduled initiation—during which a buyer can cancel inside their banking app  
19. 114  
20. . Always sync access strictly via verified Dodo webhooks (subscription.active, subscription.renewed, subscription.past_due, subscription.on_hold), never solely on return_url query strings  
21. 114  
22. .
