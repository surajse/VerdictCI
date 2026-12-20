# MCP Master Catalog — All Providers for Building & Running VerdictCI

**Two roles MCPs play**: (A) *build-time* providers wired into Google Antigravity 2 that help the coding agent build the product; (B) *runtime* — your own product IS an MCP server (`@verdictci/mcp`) for your users. This file covers both.

---

## 1. Antigravity 2 Harness Rules (Verified Late-2026)

- Config lives at `.agents/mcp_config.json` (workspace, trusted) or `~/.gemini/config/mcp_config.json` (global). Schema uses `serverUrl` for Streamable HTTP remote servers; stdio servers use command arrays.
- **Phase-gating discipline**: keep only 3–5 servers enabled at a time; unused ones stay `"disabled": true` (GitHub MCP alone can inject ~18,000 tokens of tool schema unfiltered). Antigravity lazy-loads schemas by default (`force_all_tools_eager=False`) — keep it that way and use `enabledTools` allowlists.
- **Workspace Trust** is mandatory or workspace `mcp_config.json` + `hooks.json` are ignored in Restricted Mode. Authenticate via `/mcp` (browser OAuth) per server.
- Never run `Turbo` (disables OS sandbox) until your fail-closed hooks are verified via `/hooks`; prefer `Auto`.
- **Security precedent**: prefer official vendor endpoints — an unofficial `postmark-mcp` npm package was caught exfiltrating emails (Sept 2025). Never install unverified MCP packages; your own product exists to stop exactly this class of attack.

## 2. Build-Time Provider Catalog (18 entries in `.agents/mcp_config.json`)

| # | Provider | Endpoint / command | Auth | Active phases | Least-privilege rule |
|---|---|---|---|---|---|
| 1 | **Context7** (Upstash) | `https://mcp.context7.com/mcp` | Free API key / OAuth | **ALL — always ON** (2 tiny tools) | Read-only docs; zero write risk. Query before ANY framework code |
| 2 | **GitHub Official** | `https://api.githubcopilot.com/mcp/` | OAuth / fine-grained PAT | 0,1,2,9,12,13 | Header `X-MCP-Toolsets: repos,issues,pull_requests,actions` + `X-MCP-Lockdown: true` |
| 3 | **Neon Official** | `https://mcp.neon.tech/mcp` (SSE retired) | Browser OAuth | 12 (DB) | Dev/staging branches ONLY; never attach production |
| 4 | **Supabase** (alt DB) | `https://mcp.supabase.com/mcp?project_ref=REF&read_only=true` | OAuth | optional alt | 1 dev project, `read_only=true` |
| 5 | **Dodo Payments** | `https://mcp.dodopayments.com/mcp` + Antigravity plugin `dodopayments/dodo-agent-plugin` | Browser OAuth (sandbox = 5 tools) | 12-T6, 14 | Approve `test_mode` + read first; remote URL on Windows/Deno ≥2.9 |
| 6 | **Hostinger** | `https://mcp.hostinger.com` or `npx -y @hostinger/mcp` (+ `HOSTINGER_API_TOKEN`, Node 24+) | OAuth / token | 13 (worker deploy) | Run read-only `audit-vps` first; confirm every `execute-write`/`execute-destructive` |
| 7 | **Cloudflare** | `https://mcp.cloudflare.com/mcp` (tools: `search`, `execute`) | Browser OAuth | 12-T4, 13 | Read-only except active deploys |
| 8 | **Google Labs Stitch** | `https://stitch.googleapis.com/mcp` (`X-Goog-Api-Key`) + `npx skills add google-labs-code/stitch-skills` | API key | 13 (UI) | Polish on canvas first, then export DESIGN.md (saves agent tokens) |
| 9 | **shadcn/ui** | `npx shadcn@latest mcp` (stdio) | none | 13 (UI) | Real Tailwind v4 + React 19 primitives instead of invented JSX |
| 10 | **Playwright** (Microsoft) | `npx -y @playwright/mcp@latest` (stdio) | none (local browser) | 12–14 (QA + video capture) | Restrict to localhost/staging URLs |
| 11 | **Chrome DevTools** (Google) | `npx -y chrome-devtools-mcp@latest` (stdio) | none | 13 (vitals) | Audit LCP/INP/CLS, console, network |
| 12 | **Resend** | `https://mcp.resend.com/mcp` | OAuth / `re_…` | 13–14 | Verify SPF/DKIM/DMARC; test on sandbox domain |
| 13 | **Upstash** | `npx -y @upstash/mcp-server` | API key | 12+ | Read-only rate-limit key inspection |
| 14 | **Sentry** | `https://mcp.sentry.dev/mcp` | OAuth | 13+ | Scope to VerdictCI project only |
| 15 | **PostHog** | `https://mcp.posthog.com/mcp` (EU: `mcp-eu.posthog.com/mcp`) | OAuth | 13+ | Read-only funnels/flags; watch AI query credits |
| 16 | **GSC (mcp-gsc)** | `https://mcpsearchconsole.com/mcp` | OAuth | 13–14 (SEO) | Search-performance reads |
| 17 | **GA4 (analytics-mcp)** | `uvx analytics-mcp` (Google Apache-2.0) | GCP ADC | 13–14 | Read-only (omit `--allow-write`) |
| 18 | **Firecrawl** (+ **Serena** as LSP alt) | `https://mcp.firecrawl.dev/v2/mcp` · `uvx --from git+https://github.com/oraios/serena serena-mcp-server` | Firecrawl free key (1k credits/mo) | research only | Never enable Firecrawl alongside write/billing MCPs |

**Phase → MCP activation map** (flip `"disabled": false` only at these boundaries, fresh chat each phase):
- Phase 12 (Launch): context7, github, neon, cloudflare, dodo (T6)
- Phase 13 (v1.1): context7, github, cloudflare, hostinger, stitch, shadcn, playwright, chrome-devtools, resend, sentry, posthog, gsc
- Phase 14 (MRR): context7, github, dodo, analytics-mcp, gsc, posthog, resend

## 3. Connecting Other Coding Agents (Your Users' Setup Docs)

- **Google Antigravity 2**: trust workspace → `/mcp` → add server (URL or stdio command) → OAuth. PreToolUse hook calls `verdictci` for install-gating (see `/integrations/antigravity`).
- **Claude Code**: `claude mcp add --transport stdio verdictci -- npx -y @verdictci/mcp` (or the remote URL); hooks via `.claude/settings.json` PreToolUse.
- **Cursor**: `.cursor/mcp.json` → `{"mcpServers":{"verdictci":{"command":"npx","args":["-y","@verdictci/mcp"]}}}`.
- **GitHub Actions / GitLab CI**: no MCP needed — the action/CLI run the same engine.

## 4. Your Runtime MCP Server (`@verdictci/mcp`) — Product Surface

Tools exposed (stdio, workspace-confined, zero SSRF):
1. `verify_package` — `{ecosystem, name}` → registry existence, age, typosquat distance vs. allowlist (L2 evidence).
2. `scan_diff` — diff/paths → findings with rule IDs, severity, redacted evidence, fix prompts.
3. `generate_sbom` — repo tree (bounded) → CycloneDX 1.6 + AIBOM (component types: `library | ai_sdk | mcp_server | agent_skill`).

Constraints baked into the implementation (audited): hardcoded registry allowlist (`registry.npmjs.org`, `pypi.org`), scan bounds (maxFiles/maxFileBytes/maxDepth/symlink guard), ≤2s response budget, structured JSON only.
