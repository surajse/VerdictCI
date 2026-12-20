# SEO & AI-GEO Strategy — All Pages

**Dual objective**: classic organic search (40–60% of devtool traffic) + **AI GEO** — being the cited source inside Google AI Overviews, ChatGPT Search, Claude, and Perplexity (AI engines cite official vendor docs in ~68% of technical queries; 92% of AI citations come from top-10 organic results — per the dossier's BrightEdge-sourced analysis).

---

## 1. Site Architecture Rules

- Everything indexable lives in **subfolders of one domain** (`verdictci.com/docs`, never `docs.verdictci.com`) to pool authority.
- Authenticated surfaces (`/app/*`, `/api/*`, staging) emit `X-Robots-Tag: noindex, nofollow`.
- `/llms.txt` + `/llms-full.txt` served at root as plain Markdown (HTTP 200) — the machine-readable index for coding agents.
- Every page ships **connected JSON-LD** (`@graph` with shared `@id` anchors + `sameAs` to GitHub/npm): Organization, WebSite, SoftwareApplication, TechArticle, HowTo, BreadcrumbList, FAQPage as applicable.
- **AEO twin**: `@dualmark/cloudflare` middleware serves HTML to browsers and verified Markdown to `GPTBot`, `ClaudeBot`, `PerplexityBot`, and `Accept: text/markdown` clients at the same URL (CI-verified with `bunx @dualmark/cli verify`).

## 2. Page-by-Page Matrix

| Route | Search / AI-answer intent | Indexing | JSON-LD | Conversion goal |
|---|---|---|---|---|
| `/` | "AI code verification", "AI supply chain security" | index | Organization, WebSite, SoftwareApplication | npx copy / GitHub signup |
| `/pricing` | "VerdictCI pricing", "open source EU CRA compliance cost" | index | SoftwareApplication (Offer[]), FAQPage | Dodo checkout / pilot |
| `/docs/*` + `/docs/errors/VCI-*` | Problem-shaped queries; verbatim CLI error codes ("VCI-DEP-001") | index (canonicalize versions) | TechArticle, HowTo, Breadcrumb | CLI activation / login |
| `/tools/slopsquat-checker` | "check npm slopsquatting", "package hallucination checker" | index | WebApplication, FAQPage | Backlinks + 7–9% signup |
| `/tools/cra-readiness` | "EU CRA SBOM checker", "CRA readiness tool" | index | WebApplication, FAQPage | Team trials |
| `/compare/verdictci-vs-{snyk,semgrep,coderabbit,trivy}` | Late-stage evaluation queries | index (factual only) | Article, Breadcrumb, FAQPage | Team/Enterprise trial |
| `/integrations/{antigravity,claude-code,cursor,github-actions,gitlab-ci}` | "add security check to claude code / antigravity" | index | TechArticle, HowTo | Copy-paste install |
| `/blog/*` | Topic clusters: slopsquatting, OWASP ASI, EU CRA | index | TechArticle (Person author), FAQPage | Discovery + AI citations |
| `/security`, `/changelog` | Vendor review, freshness (dateModified) | index | WebPage, TechArticle | Procurement confidence |
| `/llms.txt` | Agent discovery | text/markdown | — | Accurate agent installs |
| `/app/*`, `/api/*` | — | **noindex** | — | — |

## 3. Keyword Map (Launch Set)

| Cluster | Head | Long-tail examples | Landing |
|---|---|---|---|
| Slopsquatting | slopsquatting | "ai hallucinated npm package attack", "stop claude installing fake packages" | blog + `/tools/slopsquat-checker` |
| Agent security | AI agent security | "OWASP agentic top 10 checklist", "mcp server poisoning", "AGENTS.md prompt injection" | blog + `/docs` |
| EU CRA | EU CRA compliance | "EU CRA SBOM requirements", "ENISA 24 hour reporting tool", "Annex VII documentation generator" | blog + `/tools/cra-readiness` + pricing |
| Alternatives | snyk alternative, semgrep alternative | "snyk vs semgrep for AI code", "coderabbit security" | `/compare/*` |
| Installation | verdictci | "verdictci github action", "add verdictci to claude code / antigravity" | `/integrations/*` |

## 4. Technical Checklist (Phase 12–13 executable)

- [ ] Sitemap.xml + robots.txt (allow all except /app, /api; reference /llms.txt via `Link` header).
- [ ] Google Search Console verified (GSC MCP: `mcpsearchconsole.com/mcp`) + GA4 read-only via `analytics-mcp`.
- [ ] Core Web Vitals gates: LCP <1.5s, INP <100ms, CLS <0.05 (Astro static + font API; audit with Chrome DevTools MCP in CI).
- [ ] Canonical URLs on every page; `dateModified` on changelog + compare pages.
- [ ] FAQ schema on pricing/docs/compare (eligible for rich + AI citation format).
- [ ] OG images per page (deterministic `@verdictci/og` edge function — same design tokens).
- [ ] Status page + uptime evidence linked from `/security`.

## 5. Content Calendar (First 6 Weeks)

| Week | Publish | Target cluster |
|---|---|---|
| 1 | Flagship: "Stop AI Coding Agent Slopsquatting and Ship EU CRA-Compliant Code" (file 09) | Slopsquatting + CRA |
| 2 | "OWASP Agentic Top 10: a field guide with copy-paste VerdictCI rules" | Agent security |
| 3 | "We open-sourced our Ed25519 receipt format — verify any build offline" | Trust/developers |
| 4 | "EU CRA December 2027: the exact SBOM/VEX/Annex VII checklist" | CRA (buyer intent) |
| 5 | "Slopsquatting benchmark: 100 real agent sessions, what hallucinated" | Original data (backlink magnet) |
| 6 | "How we built VerdictCI with an AI agent in 40 gated tasks" | Meta/build-in-public (HN fodder) |

**GEO discipline**: every post opens with a 40–80-word extractable definition (the AI-citable answer), uses H2 questions verbatim, and closes with an FAQ block that matches FAQPage JSON-LD.
