# VerdictCI — Proof Before Merge

**Open-source (Apache-2.0) AI Code Verification, Agent Supply-Chain Firewall & EU CRA / AIBOM Attestation Control Plane.**

VerdictCI verifies what AI coding agents install, modify, configure, and ship before code reaches production.

## Quickstart (Local CLI)

```bash
npx verdictci check .
npx verdictci check . --json
npx verdictci sbom . --json > verdictci-sbom.cdx.json
npx verdictci verify receipt.json public.pem
```

Exit codes: `0` (`PASS` / `PASS_WITH_EVIDENCE` / `WARN`) · `1` (`BLOCK`) · `2` (`ERROR` / `INCOMPLETE`).

## GitHub Action

```yaml
- uses: surajse/VerdictCI@main
  with:
    target-path: .
    sbom-output: verdictci-sbom.cdx.json
```

## MCP Server (Antigravity 2 / Claude Code / Cursor)

```json
{
  "mcpServers": {
    "verdictci": {
      "command": "npx",
      "args": ["-y", "@verdictci/mcp"]
    }
  }
}
```

Tools exposed over `stdio`: `verify_package`, `scan_diff`, `generate_sbom`.

## What's Inside

- `packages/scanner`: Deterministic offline-first engine (lockfile/manifest parsers, Levenshtein typosquatting, SSRF-allowlisted registry check, OWASP Agentic rules, CycloneDX 1.6 manifest-derived SBOM, Ed25519 receipt signer).
- `packages/cli`: Publishable ESM CLI (`verdictci`).
- `packages/mcp-server`: Official `@modelcontextprotocol/sdk` `stdio` server (`@verdictci/mcp`).
- `packages/db`: Drizzle ORM schema + tenant-isolation helpers.
- `packages/billing`: Dodo Payments plan catalog & HMAC-SHA256 webhook verifier.
- `apps/api`: Hono Cloudflare Worker API (`/api/v1/health`, `/api/v1/scans`, SVG badges).
- `apps/web`: Next.js dashboard (`/`, `/app`, `/app/repos/[id]`, `/app/billing`, `/v/[id]`).
- `apps/site`: Astro marketing site (`/`, `/pricing`, `/compare/*`, `/llms.txt`, `/llms-full.txt`).
- `apps/worker`: Compiled Node worker with `/health` server, KEV matcher & OpenVEX generator.

## Links

- Pricing: https://verdictci.com/pricing
- Machine-readable docs: `apps/site/public/llms.txt` & `apps/site/public/llms-full.txt`
- Build system: `AGENTS.md` → `STATE.md` → `docs/BUILD_PLAN_v2.md`

## License

- Core (`apps/*`, `packages/*`): **Apache License 2.0** ([LICENSE](./LICENSE)).
- Enterprise Edition (`ee/`): separately licensed ([ee/LICENSE.enterprise](./ee/LICENSE.enterprise)).
