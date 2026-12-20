# VerdictCI 75-Second Demo Video Pipeline

- Storyboard: `video/storyboard.json`
- Target output: `verdictci-demo-75s.webm` (embedded ungated on `/`)
- Capture workflow: Remotion + Playwright live-UI capture + Kokoro-82M (Apache 2.0) TTS narration.

## Exact Scene Commands (Reproducible Local Capture)

1. **Hook & Scan (0–40s)** — Run the compiled CLI against a target directory:
   ```bash
   node packages/cli/dist/index.js check . --json
   ```
2. **CycloneDX 1.6 SBOM & Receipt (40–60s)** — Generate a manifest-derived SBOM:
   ```bash
   node packages/cli/dist/index.js sbom package.json
   ```
3. **Dashboard & Public Receipt (60–75s)** — Start the Next.js dashboard and open `/app` and `/v/[id]`:
   ```bash
   pnpm --filter @verdictci/web dev
   ```

> **Note**: Keep scenes contiguous (`startSec` of each scene equals `endSec` of the previous scene) and total duration `<= 75s`. Enforced by `tests/invariants/video-storyboard.test.ts`.
