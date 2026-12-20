# VerdictCI v1.0.0 Launch Assets Freeze

- **CLI Package (`@verdictci/cli`)**: `packages/cli/dist/index.js` (ESM + `.d.ts` + `LICENSE`)
- **MCP Server (`@verdictci/mcp`)**: `packages/mcp-server/dist/server.js` (official MCP SDK `stdio` + Zod)
- **Scanner Core (`@verdictci/scanner`)**: `packages/scanner/dist/index.js` (recursive bounded scan, fail-closed verdicts, manifest-derived CycloneDX 1.6, Ed25519 signing)
- **GitHub Action**: `action.yml` (`VerdictCI Security — AI Supply-Chain Firewall`, `${GITHUB_ACTION_PATH}`, `docs/MARKETPLACE.md`)
- **Marketing Site (`@verdictci/site`)**: Astro static build (`index`, `pricing`, 3 `/compare/*`, `llms.txt`, `llms-full.txt`, `robots.txt`, `sitemap.xml`)
- **Web Dashboard (`@verdictci/web`)**: Next.js 15 build (`/`, `/app`, `/app/repos/[id]`, `/app/billing`, `/v/[id]`)
- **Edge API (`@verdictci/api`)**: Hono Worker (`wrangler.toml`, DB-backed API key lookup, tenant-scoped `POST /api/v1/scans`, SVG badges)
- **Worker (`@verdictci/worker`)**: Compiled `dist/index.js`, HTTP `/health`, rootless Docker Compose, KEV matcher & OpenVEX generator
- **Docs & Ops**: `README.md`, `CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/MARKETPLACE.md`, `scripts/smoke.mjs`, `scripts/verify-tarballs.mjs`
- **License**: Complete official Apache License 2.0 (`LICENSE`) + commercial boundary (`ee/LICENSE.enterprise`)
