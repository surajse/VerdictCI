# 75-Second Product Demo Video — Full Script & Zero-Cost Production Pipeline

**Outputs**: `verdictci-demo-75s.webm` (landing page, ungated, fast LCP) · `verdictci-demo-16x9.mp4` (YouTube / Show HN / Product Hunt) · `verdictci-cutdown-9x16.mp4` (vertical social).

---

## 1. Production Pipeline (100% free, commercially cleared)

1. **Remotion** (Free License: individuals & companies ≤3 people, commercial OK) — frame-deterministic React compositions using `spring()` + `<TransitionSeries>`; import real DESIGN.md tokens and real sidebar strings (never fake chrome). Install official skills: `npx skills add remotion-dev/skills` into Antigravity 2. Render a placeholder-card skeleton pass FIRST to lock pacing.
2. **Playwright v1.66** `recordVideo` / `page.screencast` (1920×1080 VP9/WebM) — capture the real terminal run and the real GitHub PR; mount inside Remotion's terminal/browser chrome so viewers see authentic execution.
3. **Kokoro-82M v1.0 TTS** (Apache 2.0, ~350 MB, offline, CPU near-real-time, full commercial rights) — one consistent English voice (Bella / Sarah or 50-50 blend). Copy paced ~13–15 chars/sec; every VO clip must end **≥0.3s before** the next scene cut. Mix per-segment MP3s with FFmpeg `adelay` + `amix`.
4. **Dual export** via Remotion render: WebM for web, MP4 H.264 for YouTube/PH, 9:16 cutdown for Shorts/Reels.

---

## 2. Scene-by-Scene Script (75 seconds)

### Scene 1 — The Hook · `0:00–0:11` (11s)
**Visual**: Porcelain→obsidian snap cut. Animated terminal: a coding agent types `npm install auth-jwt-guard-v2`. Crimson callouts pop: `45% OWASP FAIL` · `HALLUCINATED PACKAGE`.
**VO** (~150 chars): *"AI coding agents ship code four times faster—and still hallucinate non-existent packages and break auth guards. One bad install, and your app is exposed."*

### Scene 2 — Instant Interception · `0:11–0:24` (13s)
**Visual**: REAL Playwright capture in clean macOS terminal chrome: `npx verdictci check` completes in 1.8s printing:
```
BLOCK · VCI-DEP-001  auth-jwt-guard-v2 does not exist on npm  (L2 registry)
WARN  · VCI-ASI-04   unpinned @latest npx in mcp_config.json  (L1)
```
**VO** (~185 chars): *"Meet VerdictCI. Run one zero-config command—or hook it straight into Google Antigravity and Claude Code. In under two seconds, VerdictCI blocks fake packages, exposed secrets, and poisoned MCP configs, locally."*

### Scene 3 — Zero Source Upload + Agent Fix · `0:24–0:38` (14s)
**Visual**: Spring-zoom into the sticky GitHub PR comment (risk-ordered). Cursor clicks **Copy Agent Fix Prompt** → paste into Antigravity 2 → diff commits → check turns emerald `PASS_WITH_EVIDENCE`.
**VO** (~180 chars): *"Your source code never leaves your machine. Every blocked finding generates an exact, deterministic prompt your coding agent fixes in seconds—flipping your pull request to verified green."*

### Scene 4 — EU CRA & Control Plane · `0:38–0:54` (16s)
**Visual**: Crossfade to `/app` (obsidian). Sidebar: SBOM & CRA Vault. Readiness `94/100`. CycloneDX 1.6 + AIBOM tree expands (components typed `ai_sdk`, `mcp_server`). Click **Export Annex VII CRA Dossier** → Ed25519 verified badge seals the receipt.
**VO** (~230 chars): *"Need EU Cyber Resilience Act readiness before December 2027? VerdictCI automatically signs a CycloneDX SBOM and AI Bill of Materials on every release, then watches your historical builds twenty-four hours a day for actively exploited vulnerabilities."*

### Scene 5 — Open-Core & Fair Pricing · `0:54–1:05` (11s)
**Visual**: Clean split panel. Left: `Apache 2.0 Open Source Core · $0 Forever` (scanner, CLI, MCP server icons). Right: `VerdictCI Cloud · Unlimited Users · From $29/mo` + global checkout method icons.
**VO** (~150 chars): *"The core scanner, CLI, and MCP server are Apache 2.0 open source, forever. Upgrade to Cloud for unlimited team seats and ten-year compliance vaults."*

### Scene 6 — Closing CTA · `1:05–1:15` (10s)
**Visual**: Porcelain end card. Mono pill: `$ npx verdictci check`. Subtext: `verdictci.com · Proof Before Merge.`
**VO** (~110 chars): *"Stop trusting vibes. Ship proof before merge. Run npx verdictci check, free, right now at verdictci dot com."*

---

## 3. Cutdown (9:16, 30s) — Scenes 1 → 2 → 6 with on-screen captions replacing Scenes 3–5 ("Fix prompts your agent runs" / "Signed EU CRA SBOMs" / "Apache 2.0 core").

## 4. QC Checklist Before Publishing
- [ ] Every VO clip ends ≥0.3s before the next cut (no audio overlaps).
- [ ] Terminal text is REAL output (no mocked green screens) — captured via Playwright against the actual CLI.
- [ ] WebM < 8 MB (autoplays without blank frame); poster frame = Scene 2 terminal.
- [ ] Captions burned into MP4 (85% of PH/Reddit views are muted).
- [ ] Logo/receipt URLs resolve to production (no localhost in any frame).
