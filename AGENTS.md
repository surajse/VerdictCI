# VerdictCI — Agent Pointer Index (Keep < 35 Lines)

VerdictCI is an Apache 2.0 open-source AI Code Verification, Agent Supply-Chain Firewall, and EU CRA / AIBOM Attestation Control Plane (`verdictci.com`).

## Canonical Source of Truth
- **Execution Ledger & Next Prompt**: Read `@STATE.md` first on every turn.
- **Autonomous `"continue"` Loop**: Follow `@.agents/skills/continue-engine/SKILL.md`.
- **Non-Negotiable Rules & Security**: Read `@GUARDRAILS.md` before editing code.
- **Product & Technical Specs**: `@docs/PRD.md`, `@docs/TRD.md`, `@docs/MONETIZATION_DODO.md`.
- **UI/UX Design DNA**: `@DESIGN.md` and `@apps/web/src/app/globals.css`.
- **MCP Providers & Activation**: `@docs/MCP_CATALOG.md` and `@.agents/mcp_config.json`.

## Core Workflow Commands
- Format & Lint: `pnpm biome check --write .`
- Typecheck: `pnpm typecheck`
- Unit & Invariant Tests: `AI_AGENT=antigravity pnpm test`
- Build Monorepo: `pnpm build`

## Hard Rules
1. Query `context7` MCP before writing framework code (Next.js 16.5.3, Astro 7.5.2, Hono 4/5, Drizzle 0.45.x, Better Auth 1.7.30).
2. Never edit `tests/invariants/`, never hardcode secrets, never vendor GPL-3.0 `BillingSDK`.
3. Never mark a task `[x]` in `STATE.md` until all verification commands exit 0 and changes are committed on the task's feature branch.
