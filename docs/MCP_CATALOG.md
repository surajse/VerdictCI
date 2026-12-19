## **6. Google Antigravity 2 Configuration and the Complete AI Coding Agent MCP Ecosystem**

Google Antigravity 2 (App v2.38–2.39+, CLI agy v1.5.22+, IDE extensions, and Python SDK) organizes agent extensibility around **five native primitives** inside .agents/ (workspace scope) and \~/.gemini/config/ (global scope): **Rules** (AGENTS.md, GEMINI.md, .agents/rules/\*.md), **Agent Skills** (.agents/skills/\<name\>/SKILL.md—which formally supersede deprecated .agents/workflows/  
), **Lifecycle Hooks** (.agents/hooks.json), **MCP Servers** (.agents/mcp_config.json), and **Custom Subagents /** /swarm parallel workers  
.

### **Calibrating Your Antigravity 2 Controls Before Phase 0**

Looking directly at your interface (Gemini Helium Low, Turbo, Ask anything, @ to mention, / for actions), enforce four disciplined habits. First, **upgrade your model depth**: on Google AI Pro, Ultra, or Enterprise plans, select Orchestrator (pairing Gemini Neon or Gemini Carbon planning with Gemini Helium execution, automatically falling back to the planner whenever tests fail twice  
) for architecture, database, auth, and billing phases, and Gemini Helium High for scoped feature edits and /swarm workers; on the free tier, switch from Low to Gemini Helium High or Extra (xhigh) for critical code  
. Second, **switch** Turbo **to** Auto: Turbo disables the OS sandbox and auto-runs terminal commands and outside-workspace file access  
; keep Auto active until your fail-closed PreToolUse hooks are confirmed via /hooks, and confirm no leftover third-party hooks (such as an uninstalled Orca block in \~/.gemini/config/hooks.json) are silently overriding permissions  
. Third, **use** / **and** @ **deliberately**: trigger /plan before every multi-file or schema change so you can review and attach inline comments to the **Implementation Plan** artifact before clicking **Proceed**  
; use @file, @rules:, and @conversation: chips for surgical context  
; and run /swarm only when file ownership divides cleanly across packages with a dedicated @verifier worker  
. Fourth, **enforce the 3–5 active MCP ceiling**: keep unused servers "disabled": true per phase so tool schemas (GitHub MCP alone can add \~18,000 tokens unfiltered  
) never crowd your context window, relying on Antigravity's default lazy schema loading (force_all_tools_eager=False) and enabledTools allowlists  
.

### **Master Catalog of All 16 Verified MCP Providers for VerdictCI**

Every provider below is verified from official documentation or repositories as of December 2026. Always prefer official vendor endpoints over unverified third-party packages (in September 2025, an unofficial postmark-mcp npm package was caught covertly BCC-exfiltrating emails  
).

| # | Category | Official MCP Provider | Verified Endpoint / Local Command | Auth Method | Active Build Phases | Least-Privilege Safety Rule |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **1** | **Live Docs (Anti-Hallucination)** | **Context7 (Upstash)** 152 | Remote: https\://mcp.context7.com/mcp *(or* npx -y @upstash/context7-mcp*)* 269 | Free API Key (Authorization: Bearer) or OAuth 152 | **ALL Phases** (Always ON — 2 tiny tools) 152 | Read-only docs lookup; zero write risk |
| **2** | **Version Control & CI** | **GitHub Official Remote MCP** 203 | Remote: https\://api.githubcopilot.com/mcp/ 203 | OAuth or fine-grained PAT (Authorization: Bearer) 270 | Phases 0, 1, 2, 9 | Set X-MCP-Toolsets: repos,issues,pull_requests,actions + X-MCP-Lockdown: true 203 |
| **3** | **Database & Branching** | **Neon Official Remote MCP** 160 | Remote: https\://mcp.neon.tech/mcp *(Note:* /sse *retired)* 266 | Browser OAuth 172 | Phases 3, 4 | **Dev/staging ONLY**; never attach to production DB; test migrations on throwaway branches 160 |
| **4** | **Database (Alt Option)** | **Supabase Official MCP** *(if swapping Neon)* 272 | Remote: https\://mcp.supabase.com/mcp?project_ref=REF\&read_only=true 160 | Browser OAuth 273 | Optional Alt | Scope strictly to 1 dev project + read_only=true 160 |
| **5** | **Payments & MoR** | **Dodo Payments Official MCP & Plugin** 188 | Remote: https\://mcp.dodopayments.com/mcp *(Docs:* https\://knowledge.dodopayments.com/mcp*)*; Antigravity plugin: dodopayments/dodo-agent-plugin 188 | Browser OAuth (Code Mode sandbox: 5 tools) 274 | Phase 4 | **Approve** test_mode **+ Read first**; use remote URL on Windows or Deno ≥2.9 (local Deno sandbox fails on ≥2.9) 274 |
| **6** | **VPS, DNS & Hosting** | **Hostinger Official MCP** 235 | Remote: https\://mcp.hostinger.com *(or local* npx -y @hostinger/mcp *with* HOSTINGER_API_TOKEN*, Node 24+)* 235 | Browser OAuth (hosted) or API Token (local CI) 235 | Phase 9 (Scale/Deploy) | Run read-only audit-vps first; confirm every execute-write / execute-destructive call 276 |
| **7** | **Edge Hosting & R2/Queues** | **Cloudflare Official Code Mode MCP** 160 | Remote: https\://mcp.cloudflare.com/mcp *(2 tools:* search *+* execute*)* 160 | Browser OAuth 160 | Phases 6, 9 | Grant read-only unless actively deploying staging Workers 160 |
| **8** | **UI Design Generation** | **Google Labs Stitch MCP + Skills** 176 | Remote: https\://stitch.googleapis.com/mcp (X-Goog-Api-Key) + npx skills add google-labs-code/stitch-skills --skill '\*' 176 | Stitch API Key header 176 | Phase 5 (UI/UX) | Polish screens on stitch.withgoogle.com canvas first, then export DESIGN.md to save agent tokens 277 |
| **9** | **UI Component Registry** | **shadcn/ui Official MCP** 174 | Local stdio: npx shadcn@latest mcp 175 | None (public registry) 175 | Phase 5 (UI/UX) | Pulls real Tailwind v4 + React 19 primitives instead of invented JSX 174 |
| **10** | **E2E Browser QA & Video** | **Playwright Official MCP (Microsoft)** 160 | Local stdio: npx -y @playwright/mcp@latest 175 | None (local browser) 266 | Phases 5, 7, 8 | Restrict to localhost and staging URLs |
| **11** | **Core Web Vitals & DOM** | **Chrome DevTools Official MCP (Google)** 161 | Local stdio: npx -y chrome-devtools-mcp@latest 161 | None 161 | Phases 6, 8 | Audit Lighthouse LCP/INP/CLS, console errors, and network waterfalls 160 |
| **12** | **Transactional Email** | **Resend Official MCP** 283 | Remote: https\://mcp.resend.com/mcp *(or* npx -y resend-mcp*)* 283 | Browser OAuth or Bearer re_... 283 | Phases 3, 4 | Verify SPF/DKIM/DMARC & test templates on sandbox domain before live sends 286 |
| **13** | **Redis & Rate Limits** | **Upstash Official MCP** 287 | Local stdio: npx -y @upstash/mcp-server *(or hosted OAuth)* 288 | Upstash API Key / OAuth 289 | Phase 3 | Read-only grant for inspecting rate-limit keys & cache TTLs 287 |
| **14** | **Error & Crash Telemetry** | **Sentry Official MCP** 272 | Remote: https\://mcp.sentry.dev/mcp 272 | Browser OAuth 272 | Phases 8, 9+ | Scope strictly to the VerdictCI project 291 |
| **15** | **Product Funnels & Flags** | **PostHog Official MCP** 266 | Remote: https\://mcp.posthog.com/mcp *(EU:* mcp-eu.posthog.com/mcp*)* 292 | Browser OAuth 292 | Phases 6, 9+ | Read-only funnels & flag audits; monitor PostHog AI query credit usage 291 |
| **16** | **SEO, GA4, Scraping & LSP** | **GSC (**mcp-gsc**) + GA4 (**analytics-mcp**) + Firecrawl + Serena** 282 | GSC: https\://mcpsearchconsole.com/mcp (or OSS mcp-gsc); GA4: uvx analytics-mcp (Google official Apache-2.0 v1.1.0); Firecrawl: https\://mcp.firecrawl.dev/v2/mcp; Serena: uvx --from git+https\://github.com/oraios/serena serena-mcp-server 282 | OAuth / GCP ADC / Firecrawl free key (1k credits/mo) 295 | Phase 6 (SEO) & Late Refactor | Keep GA4 read-only (omit --allow-write) 295 ; never enable Firecrawl alongside write/billing MCPs 149 |

### **Production Google Antigravity 2** .agents/mcp_config.json **(18 Entries, Zero Plaintext Secrets)**

Place this file at .agents/mcp_config.json inside your repository root (or \~/.gemini/config/mcp_config.json globally)  
. Antigravity's schema uses serverUrl for Streamable HTTP remote servers and keeps all 16 non-Phase-0 servers "disabled": true by default so only context7 and github load at startup  
. After saving, trust your workspace (Workspace Trust blocks workspace mcp_config.json and hooks.json in Restricted Mode  
), open **Plugins \> Installed \> MCP Servers** (in Software Engineering layout) or run /mcp in agy CLI, and complete browser OAuth  
.
