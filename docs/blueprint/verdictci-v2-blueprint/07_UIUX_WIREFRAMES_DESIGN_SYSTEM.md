# UI/UX Design System & Wireframes — Premium Minimalist (Linear / Vercel Geist / Stripe Craft)

**Rule of restraint**: porcelain-white canvas, hairline 1px borders, zero neon gradients, zero heavy shadows, WCAG AA (≥4.5:1 body, ≥3:1 controls). The premium feel comes from typography, spacing discipline, and evidence-density — never decoration.

---

## 1. Design Tokens (OKLCH — Tailwind v4 `@theme inline`, already in `apps/web/src/app/globals.css`)

```css
:root {
  --background: oklch(0.995 0.002 247);      /* Porcelain white */
  --surface: oklch(0.975 0.004 247);         /* Elevated panel */
  --foreground: oklch(0.145 0.012 260);      /* Deep charcoal ink */
  --muted-foreground: oklch(0.46 0.015 260); /* Secondary metadata */
  --border: oklch(0.90 0.006 255);           /* 1px hairline */
  --primary: oklch(0.51 0.19 258);           /* Electric cobalt CTA */
  --primary-foreground: oklch(0.99 0 0);
  --status-pass: oklch(0.58 0.16 155);       /* Verified emerald */
  --status-warn: oklch(0.72 0.16 70);        /* Caution amber */
  --status-block: oklch(0.56 0.21 25);       /* Critical crimson */
}
.dark {  /* Obsidian — dashboard default dark, marketing default light */
  --background: oklch(0.13 0.012 260); --surface: oklch(0.17 0.014 260);
  --foreground: oklch(0.96 0.005 260); --muted-foreground: oklch(0.68 0.014 260);
  --border: oklch(0.26 0.015 260);     --primary: oklch(0.62 0.19 258);
}
```

**Typography**: Inter (UI) + JetBrains Mono (rule IDs, commit SHAs, terminal pills — always `tabular-nums`).
**Spacing**: strict 4px grid (`--spacing: 0.25rem`). **Radii**: 6px controls, 8px panels. **Elevation**: 1px borders + subtle surface shift only.
**Component sourcing**: shadcn/ui (MIT) primitives → `components/ui/` raw · `components/primitives/` product-aware · `components/blocks/` page sections. Never vendor GPL-3.0 BillingSDK.

---

## 2. Wireframe — Marketing Homepage `/` (Astro SSG, light)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ◆ VerdictCI      Docs  Pricing  Compare  Free Tools   ★ 1.2k   [Start Free]│  ← sticky, hairline bottom border
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   Proof Before Merge. Built for AI-Speed Code.                H1 · 56px   │
│   Block hallucinated packages, poisoned agent configs, and skipped       │
│   auth guards — deterministically, before install. Zero source upload.   │
│                                                                          │
│   ┌─ terminal pill (mono, 1-click copy) ──────────────┐  [Connect        │
│   │ $ npx verdictci check                             │   GitHub — Free] │  ← ONE primary CTA
│   └───────────────────────────────────────────────────┘  No credit card  │
│                                                                          │
│   ▶ 75-second demo (ungated WebM, autoplay muted)                        │
├──────────────────────────────────────────────────────────────────────────┤
│  45% of AI-generated code fails security tests · 43% of hallucinated     │  ← proof strip (mono, muted)
│  package names repeat · EU CRA full enforcement Dec 11, 2027             │
├──────────────────────────────────────────────────────────────────────────┤
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐                 │
│  │ PRE-INSTALL   │  │ AGENT & MCP   │  │ SIGNED CRA    │  ← 3-pillar    │
│  │ FIREWALL      │  │ AUDITOR       │  │ VAULT         │     bento grid  │
│  │ Slopsquatting │  │ ASI01–ASI10   │  │ CycloneDX 1.6 │                │
│  │ + age gates   │  │ config scan   │  │ + Ed25519     │                │
│  └───────────────┘  └───────────────┘  └───────────────┘                │
├──────────────────────────────────────────────────────────────────────────┤
│  BEFORE/AFTER diff:  ✗ BLOCK VCI-DEP-001 (crimson)  →  ✓ PASS_WITH_      │
│     EVIDENCE (emerald) with receipt link /v/01J…                          │
├──────────────────────────────────────────────────────────────────────────┤
│  Trusted-by logos · Docs · Compare · Security · Legal · /llms.txt        │
└──────────────────────────────────────────────────────────────────────────┘
```
Mechanics: single CTA above fold (13.5% vs 10.5% conversion, per the dossier); `cli_copied` event on copy; LCP <1.5s (no chat widgets, no heavy JS).

## 3. Wireframe — Pricing `/pricing` (Astro + React island)

```
│  Pricing                                    [Monthly ▾ | Annual — 2 mo free]│
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌──────────────────────┐ │
│  │ COMMUNITY   │ │ PRO         │ │ TEAM ★Most  │ │ ENTERPRISE           │ │
│  │ $0 forever  │ │ $29/mo      │ │ $149/mo     │ │ $1,499/mo            │ │
│  │             │ │             │ │ popular     │ │ or $14,990/yr ACH    │ │
│  │ · unlimited │ │ · 10 priv   │ │ · unlimited │ │ · /ee/ self-hosted   │ │
│  │   public    │ │   repos     │ │   USERS     │ │ · SAML/SCIM          │ │
│  │   repos     │ │ · 2.5k      │ │ · 50 repos  │ │ · 10-yr CRA vault    │ │
│  │ · 500       │ │   scans/mo  │ │ · 20k scans │ │ · 24h ENISA packs    │ │
│  │   scans/mo  │ │ · watchtower│ │ · org allow-│ │ · SIEM audit drain   │ │
│  │ · 7d history│ │ · 1-yr vault│ │   lists     │ │ ──────────────────── │ │
│  │             │ │             │ │ · 5-yr vault│ │ [Book 14-Day Paid    │ │
│  │ [Start Free]│ │ [Start Pro] │ │ [Start Team]│  Pilot]               │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └──────────────────────┘ │
│  Scan estimator slider:  ──●──────── 8,000 scans/mo → "Team saves $312   │
│                            vs per-seat Snyk @ $24/dev × 14 devs"          │
│  Apache 2.0 vs /ee/ boundary table · FAQ accordion (FAQPage JSON-LD)     │
```

## 4. Wireframe — Control Plane `/app` (Next.js, obsidian dark, noindex)

```
┌───────────┬──────────────────────────────────────────────────────────────┐
│ ◆ VerdictCI│ org: acme ▾   ⌘K search…                    [Run Scan] [Docs]│
├───────────┼──────────────────────────────────────────────────────────────┤
│ OVERVIEW  │ READINESS 94/100 ▓▓▓▓▓▓▓▓▓░   12 repos · 3,204 scans this mo │
│ Repos     │ ┌─ scans/mo meter: 3,204 / 20,000 ────────────────┐          │
│ PR Verifs │ └──────────────────────────────────────────────────┘          │
│ SBOM &    │ RISK INBOX (risk-ordered, never alphabetical)                 │
│  CRA Vault│ ┌───────────────────────────────────────────────────────────┐│
│ MCP Gov-  │ │ ✗ BLOCK  VCI-DEP-001  acme/api  PR #482  2 min ago        ││
│  ernance  │ │   zod-fast@2.1.0 does not exist on npm (L2 registry)      ││
│ Billing & │ │   [Copy Agent Fix Prompt] [Suppress] [Open PR]             ││
│  Usage    │ ├───────────────────────────────────────────────────────────┤│
│ Settings  │ │ ⚠ WARN   VCI-ASI-04   acme/web  mcp_config.json           ││
│           │ │   unpinned @latest npx command (L1)                       ││
│  Elena C. │ │   [Copy Agent Fix Prompt] [Allowlist]                     ││
│  ▾ sign out│└───────────────────────────────────────────────────────────┘│
│           │ TOP-3 FIX-FIRST QUEUE · usage bars · [Dodo Customer Portal]  │
└───────────┴──────────────────────────────────────────────────────────────┘
```
Every server component + route handler validates the Better Auth session. Finding drawer slides over; "Copy Agent Fix Prompt" copies the deterministic remediation prompt the user pastes into Antigravity 2 / Claude Code.

## 5. Wireframe — Public Receipt `/v/[id]` (viral surface, zero-login, light)

```
│  ✓ VERIFIED · PASS_WITH_EVIDENCE            [signature ✓ Ed25519 · vci-2026-01] │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ repo acme/api · commit 8f3c9a1 · 2026-12-20 14:02 UTC · rules v1.4 │   │
│  │ SBOM SHA-256 4f2e… · 214 components · 3 AI SDKs · 4 MCP servers    │   │
│  │ CHECKED: manifests ✓ rules ✓ configs ✓ registry ✓  · NOT: secrets ✗│   │
│  └────────────────────────────────────────────────────────────────────┘   │
│  README badge:  [![VerdictCI](…/badge/acme.svg)]  ← copyable markdown      │
│  Verify your repo in 15 seconds →  $ npx verdictci check                    │
```

## 6. Remaining Surfaces (spec summary)

- **`/compare/verdictci-vs-{snyk,semgrep,coderabbit,trivy}`**: factual 6-row capability matrices (zero mudslinging), FAQ, `Article + BreadcrumbList + FAQPage` JSON-LD.
- **`/docs/*` + `/docs/errors/VCI-*`**: every rule ID gets a page (problem-shaped search intent + verbatim CLI error codes).
- **`/integrations/{antigravity,claude-code,cursor,github-actions,gitlab-ci}`**: runnable copy-paste configs, `HowTo` schema — programmatic SEO.
- **`/tools/slopsquat-checker` + `/tools/cra-readiness`**: Turnstile-gated free diagnostics (7–9% tool→signup).
- **`/security` + `/changelog`**: procurement review page (dateModified freshness), `/llms.txt` + `/llms-full.txt` at root.

## 7. Accessibility & Craft Checklist

- Contrast AA on both themes; focus-visible rings (2px cobalt); keyboard-complete dashboard (⌘K, j/k list nav); `prefers-reduced-motion` honored (no spring animations).
- Mobile: pricing stacks (58% of pricing traffic is mobile); dashboard is desktop-first but Risk Inbox degrades to single column; receipts fully responsive.
- Motion budget: 150–250ms ease-out only; terminal pills type at 60ms/char in demo video, never on the live site.
- Empty states are product surfaces: "Connect a repository…" always carries the exact next command.
