## **9. Complete Website SEO, AI GEO Architecture, and Flagship Launch Blog Post**

Organic search drives **40%–60% of traffic for most developer tools in 2026**, while **AI GEO (Generative Engine Optimization)** governs visibility inside Google AI Overviews, ChatGPT Search, Claude, and Perplexity  
. A BrightEdge study cited in 2026 dev-SEO analyses found AI engines cite **official vendor documentation in 68% of technical queries**, and 92% of AI citations originate from top-10 organic search results  
. Host /docs, /blog, /compare, and /tools strictly as **root-domain subfolders (**verdictci.com/docs**, never isolated subdomains)** to pool domain authority  
.

### **Site-Wide SEO & AI GEO Matrix (All Pages)**

| URL Route | Primary Search / AI-Answer Intent | Rendering & Indexing Policy | Required Schema.org JSON-LD Nodes | Primary Conversion Goal |
| :---- | :---- | :---- | :---- | :---- |
| / | Brand + "AI code verification", "AI supply chain security" | Astro SSG (Pure HTML) · index, follow | @graph: Organization, WebSite, SoftwareApplication 136 | npx copy / Free GitHub signup |
| /pricing | "VerdictCI pricing", "open source EU CRA compliance cost" | Astro SSG + Estimator Island · index, follow | SoftwareApplication (Offer array), FAQPage 141 | Dodo Checkout / Paid Pilot |
| /docs/\* & /docs/errors/\[code\] | Problem-shaped queries & verbatim CLI error codes (VCI-DEP-001) 137 | Astro SSG · index, follow (canonicalize legacy versions) 137 | TechArticle, HowTo, BreadcrumbList 136 | CLI activation & Cloud login |
| /tools/slopsquat-checker & /tools/cra-readiness | High-intent free diagnostic queries ("check npm slopsquatting", "EU CRA SBOM checker") 136 | Astro SSG + Turnstile API · index, follow | WebApplication, FAQPage | Backlinks + 7%–9% tool-to-signup 101 |
| /compare/verdictci-vs-\[tool\] | Late-stage evaluation (vs-snyk, vs-semgrep, vs-coderabbit, vs-trivy) 137 | Astro SSG · index, follow (factual matrices, zero mudslinging) 219 | Article, BreadcrumbList, FAQPage | Team & Enterprise trials |
| /integrations/\[agent-or-ci\] | Programmatic SEO (google-antigravity, claude-code, github-actions, cursor, gitlab-ci) 219 | Astro SSG (runnable configs + schemas, zero thin boilerplate) 219 | TechArticle, HowTo, BreadcrumbList | Instant copy-paste install |
| /blog/\* | Topical clusters (Slopsquatting, OWASP ASI01–10, EU CRA Dec 2027) 192 | Astro SSG · index, follow (40–80 word extractable lead definition) 192 | TechArticle (Person author), FAQPage, BreadcrumbList 192 | Organic discovery & AI citations |
| /security & /changelog | Enterprise vendor review & freshness signals (dateModified) 192 | Astro SSG · index, follow | WebPage, TechArticle | Clear procurement security review |
| /llms.txt & /llms-full.txt | Machine-readable index for coding agents (Antigravity, Claude Code, Cursor) 136 | Plain Markdown HTTP 200 at site root 136 | Curated Markdown briefing | Accurate agent discovery |
| /app/\*, /api/\*, staging.\* | Authenticated SaaS, auth callbacks, previews | SSR / Dynamic · X-Robots-Tag: noindex, nofollow 136 | None | Protect crawl budget & privacy |

Wire three technical accelerators into apps/site: first, emit a **connected JSON-LD** @graph linking Organization, SoftwareApplication, TechArticle, and BreadcrumbList through shared @id anchors and sameAs profiles (GitHub, npm, Wikidata)  
; second, wrap your Astro Cloudflare Worker in Dodo Payments' Apache 2.0 @dualmark/cloudflare (createAEOWorker) so browsers receive static HTML while GPTBot, ClaudeBot, PerplexityBot, and Accept: text/markdown clients receive verified Markdown twins (X-Markdown-Tokens) at the identical URL, tested in CI with bunx @dualmark/cli verify  
; and third, hold Core Web Vitals strictly inside LCP \< 2.5s**,** INP \< 200ms**,** CLS \< 0.1 using Astro's built-in Fonts API and automated Chrome DevTools MCP + Search Console MCP (mcp-gsc) checks  
.
