# Master Day-0 Bootstrap Prompt for Google Antigravity 2

## Pre-Flight Settings Check (Do First — 2 Minutes)
1. Switch Model: **`Gemini Helium Low` -> `Orchestrator`** (Pro/Ultra/Enterprise) or **`Gemini Helium High`** (Free).
2. Switch Execution Policy: **`Turbo` -> `Auto`** (OS Sandbox ON).
3. Open this unzipped `verdictci/` folder in Antigravity 2 and click **Trust** (Restricted Mode disables `.agents/mcp_config.json` and `.agents/hooks.json`).
4. Run `/mcp` and authenticate **`context7`** and **`github`** (leave the other 16 phase-gated MCPs `"disabled": true` until their phases arrive).

---

## Paste This Exact Prompt Once Into Antigravity 2

```text
/plan
Read @AGENTS.md, @STATE.md, @GUARDRAILS.md, @docs/PRD.md, and @docs/TRD.md.
First, verify the three cross-platform Node.js hook scripts in .agents/hooks/ (safety-gate.mjs, post-format.mjs, stop-verify.mjs) with `node --check`, and update .agents/hooks.json with this workspace's exact absolute path.
Second, execute Task P0-T1 inside STATE.md following .agents/skills/continue-engine/SKILL.md.
Query Context7 MCP before writing any framework config, verify every package before installing, pass all deterministic verification gates, commit to branch feat/p0-monorepo-harness, update STATE.md with the pre-engineered prompt for P0-T2, and pause cleanly so I can reply "continue".
```

---

### Your Exact First 60 Minutes Tonight

1. **Fix Antigravity 2 Settings** (2 min): Switch `Gemini Helium Low` → **`Orchestrator`** (Pro/Ultra) or **`Gemini Helium High`** (Free), and switch `Turbo` → **`Auto`**.
2. **Materialize Your Repo & `.zip`** (3 min): Run `bootstrap-verdictci.sh` locally to scaffold the monorepo and archive `verdictci-blueprint-mvp.zip`, then populate `AGENTS.md`, `STATE.md`, `GUARDRAILS.md`, `DESIGN.md`, `docs/PRD.md`, `docs/TRD.md`, `.agents/mcp_config.json`, `.agents/hooks.json`, and `.agents/skills/continue-engine/SKILL.md`.
3. **Connect Phase-0 MCPs** (5 min): Click **Trust** on your workspace, open `/mcp` inside Antigravity, authenticate **Context7** and **GitHub**, and leave the other 16 phase-specific MCPs `"disabled": true` until their phases arrive.
4. **Launch the Autonomous Factory** (50 min): Paste the **Master Day-0 Bootstrap Prompt** from Section 7 so Antigravity builds the fail-closed Node.js hooks, initializes the Turborepo/Biome/Vitest harness, verifies hooks via `/hooks`, commits `P0-T1`, and hands you the pre-engineered prompt for `P0-T2`. From there, review every architectural `/plan` card, open a fresh chat at each Phase boundary, type **`continue`**, and take VerdictCI from zero to verified open-core MRR.
```
