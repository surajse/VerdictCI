---
name: continue-engine
description: Autonomous step-by-step, prompt-by-prompt, phase-by-phase build state machine for VerdictCI in Google Antigravity 2. Trigger whenever the user types "continue", "next", or pastes the Day-0 Bootstrap Prompt.
---

# VerdictCI Autonomous `"continue"` Engine

When the user says **`continue`** (or launches a phase), execute this exact deterministic state machine without skipping steps:

## Step 1: Load Ground Truth
1. Read `AGENTS.md`, `STATE.md`, and `GUARDRAILS.md`.
2. Identify the **first unchecked task** (`- [ ]`) in `STATE.md`.
3. Check the task's **Required MCPs** and **Git Branch**. If a required MCP is still `"disabled": true` in `.agents/mcp_config.json`, pause and tell the user the exact MCP server name to enable in `/mcp` before proceeding.

## Step 2: Plan & Context Verification
1. Switch to or create the task's Git feature branch (never commit directly to `main`).
2. Query `context7` MCP for any framework or library touched by this task.
3. Produce a concise 5–8 line implementation plan covering exact files to create/modify and tests to run.

## Step 3: Execute & Fix All Bugs Deterministically
1. Write clean, typed, production-grade code adhering strictly to `docs/PRD.md`, `docs/TRD.md`, and `DESIGN.md`.
2. Run deterministic verification gates:
   - `pnpm biome check --write .`
   - `pnpm typecheck`
   - `AI_AGENT=antigravity pnpm test`
3. If any check fails, diagnose the root cause and fix the code (never weaken `tests/invariants/`). After 3 failed attempts, stop and report the exact blocker to the user.

## Step 4: Commit & Advance `STATE.md`
1. Commit changes with a conventional commit message: `feat(<TASK_ID>): <short summary>`.
2. Mark the completed task `- [x]` in `STATE.md` with the commit hash and verification summary.
3. Populate the **`Active Next Prompt`** block at the top of `STATE.md` with a self-contained, fully engineered prompt for the next unchecked task.

## Step 5: Pause Cleanly for User `"continue"`
Respond to the user with:
1. **Completed**: `<TASK_ID>` summary + commit hash + passed checks.
2. **Next Task**: `<NEXT_TASK_ID>` title + any MCP toggle or fresh-chat Phase boundary notice.
3. **Pre-Engineered Next Prompt**: Display the exact prompt saved in `STATE.md` and end with:
   > Reply **`continue`** to execute `<NEXT_TASK_ID>`.
