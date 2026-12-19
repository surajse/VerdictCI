## **8. Premium Minimalist UI/UX Design System and Frontend Wireframes**

AI-generated web interfaces look generic when models are prompted with vague aesthetic adjectives and forced to invent spacing, colors, and radii on the fly  
. Ground your frontend deterministically using **Canvas-First Design DNA (**DESIGN.md**)**, **Tailwind CSS v4** @theme inline **OKLCH tokens**, and **source-owned shadcn/ui primitives**  
.

### **Design System Specification (**DESIGN.md **— Linear / Vercel Geist / Stripe Craft)**

Save DESIGN.md at your repository root, ingest it into **Google Labs Stitch** (stitch.withgoogle.com) via Stitch MCP to iterate visually on canvas before generating React code (saving agent context tokens  
), and implement its tokens inside apps/web/src/app/globals.css. Visual restraint governs every surface: porcelain-white primary canvas in light mode (Obsidian Dark toggle for dashboard work), hairline 1px borders, zero decorative neon gradients or heavy drop shadows, WCAG AA contrast ≥4.5:1 for body text and ≥3:1 for controls, Inter/Geist Sans for UI paired with JetBrains Mono/Geist Mono (tabular-nums) for rule IDs, commit hashes, and terminal pills, strict 4px spacing units (--spacing: 0.25rem), and crisp 6px control / 8px panel border radii  
.

```css
@import "tailwindcss";
@import "tw-animate-css";

:root {
  --background: oklch(0.995 0.002 247);     /* Porcelain white */
  --surface: oklch(0.975 0.004 247);        /* Elevated panel */
  --foreground: oklch(0.145 0.012 260);     /* Deep charcoal ink */
  --muted-foreground: oklch(0.46 0.015 260);/* Secondary metadata */
  --border: oklch(0.90 0.006 255);          /* 1px hairline border */
  --primary: oklch(0.51 0.19 258);          /* Electric cobalt CTA */
  --primary-foreground: oklch(0.99 0 0);
  --status-pass: oklch(0.58 0.16 155);      /* Verified emerald */
  --status-warn: oklch(0.72 0.16 70);       /* Caution amber */
  --status-block: oklch(0.56 0.21 25);      /* Critical block crimson */
}

.dark {
  --background: oklch(0.13 0.012 260);      /* Obsidian canvas */
  --surface: oklch(0.17 0.014 260);         /* Elevated dark card */
  --foreground: oklch(0.96 0.005 260);
  --muted-foreground: oklch(0.68 0.014 260);
  --border: oklch(0.26 0.015 260);
  --primary: oklch(0.62 0.19 258);
  --primary-foreground: oklch(0.99 0 0);
}

@theme inline {
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-foreground: var(--foreground);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-pass: var(--status-pass);
  --color-warn: var(--status-warn);
  --color-block: var(--status-block);
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
```

Initialize shadcn/ui via npx shadcn@latest init (automatically configuring Tailwind v4, React 19, tw-animate-css, and data-slot attributes without forwardRef  
), and keep components separated into components/ui/ (raw source primitives), components/primitives/ (product-aware wrappers), and components/blocks/ (reusable page sections)  
.  
![][image4]

### **Page-by-Page Frontend Wireframe Blueprints (All 4 Core Surfaces)**

| Page Route & Purpose | Vertical Section Flow (Top → Bottom) | Key Interactive & Conversion Mechanics |
| :---- | :---- | :---- |
| **1. Marketing Homepage (**/**)** *(Astro 7.5 SSG)* | **Header** (Logo, Docs, Pricing, Free Tools, GitHub ★ count, Start Free) → **Hero** (H1: *"Proof Before Merge. Built for AI-Speed Code."*, subhead covering Slopsquatting + MCP + EU CRA, 1-click copyable npx verdictci check pill + Primary CTA Connect GitHub — Free + No credit card required) → **Ungated 75s Demo Video** (WebM) → **Empirical Proof Strip** (OWASP failure, slopsquatting, Dec 11, 2027 EU CRA countdown) → **3-Pillar Bento Grid** (Pre-Install Firewall / Agent & MCP Auditor / Signed CRA Vault) → **Before/After Code Diff Preview** (BLOCK vs PASS_WITH_EVIDENCE) → **Footer** (Docs, Compare, Security, Legal, /llms.txt). | Single primary CTA above the fold (Unbounce's 18,639-page study reported 13.5% conversion for single-CTA pages vs 10.5% for 3+ CTAs 10 ); terminal copy triggers PostHog cli_copied; zero heavy chat widgets so LCP \< 1.5s 141 . |
| **2. Pricing Page (**/pricing**)** *(Astro 7.5 + React Island)* | **Header** → **Billing Toggle** (Monthly vs Annual — 2 Months Free defaulted ON 10 ) → **3-Column Self-Serve Grid** (Community $0, Pro $29/mo, Team $149/mo marked Most Popular 10 ) → **Wide Enterprise Strip** ($1,499/mo or $14,990/yr ACH — Self-hosted /ee/, SSO/SCIM, 10-Yr CRA Vault) → **Interactive Scan & Repo Estimator Slider** 181 → **Apache 2.0 vs** /ee/ **Boundary Table** → **Pricing FAQ Accordion** (FAQPage JSON-LD). | Exactly one CTA per tier; transparent $1,499/mo Enterprise anchor + Book 14-Day Paid Pilot; mobile-first stacked cards (mobile represents 58% of pricing-page traffic 178 ). |
| **3. Control Plane (**/app/\***)** *(Next.js 16.5.3)* | **Persistent Left Rail** (Overview, Repos, PR Verifications, SBOM & CRA Vault, MCP Governance, Billing & Usage, Settings) + **Top Bar** (Org Switcher, ⌘K Command Search, Run Scan) → **Workspace** (KPI Strip, Risk-Ordered Verification Feed, Slide-Over Finding Drawer, Metered Usage Bars, Dodo Customer Portal Button). | X-Robots-Tag: noindex; Better Auth session validated inside every Server Component and Route Handler 164 ; 1-click **"Copy Agent Fix Prompt"** and **"Export Annex VII CRA Dossier"**. |
| **4. Public Receipt (**/v/\[id\]**)** *(Viral Growth Surface)* | **Verified Header Banner** (PASS_WITH_EVIDENCE emerald seal + Ed25519 Verified signature check) → **Immutable Metadata** (Repo, Commit SHA, Timestamp, Ruleset Version, SBOM SHA-256 Digest) → **Checked vs. Unchecked Scope Matrix** → **Embeddable README Markdown Badge** → **Footer CTA** (Verify your repo in 15s → npx verdictci check). | Zero-login public verification artifact (only when opted in via isPublicReceipt: true), powering viral README & PR distribution. |
