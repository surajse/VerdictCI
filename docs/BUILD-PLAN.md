# VerdictCI — Evidence-Based Build Plan & Gap Register

**Positioning:** Proof Before Merge — an evidence-first Agent & Software Supply-Chain Security Control Plane.
**Blueprint Reference:** `docs/blueprint-2026-12-20/VerdictCI-Startup-Blueprint/` (18/18 SHA-256 checksums verified).
**Core License:** Apache-2.0 (`LICENSE`). Commercial boundary: `/ee` (`ee/LICENSE.enterprise`).

## Evidence-Backed Engineering Gap Register

| ID | Severity | Affected Files | Evidence & Impact | Recommended Fix | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- |
| **GAP-01** | **CRITICAL** | `packages/cli/src/commands.ts` | `runCheckPath()` returns `PASS_WITH_EVIDENCE` when a target path does not exist or has zero scannable files. | Implement explicit typed outcomes: `PASS`, `WARN`, `BLOCK`, `ERROR`, `INCOMPLETE`. Never return `PASS` for missing/unreadable/empty targets. | Missing path returns `ERROR` (exit non-zero); empty dir returns `INCOMPLETE`. |
| **GAP-02** | **CRITICAL** | `action.yml` | Runs `node packages/cli/dist/index.js` relative to the consumer workspace instead of `${GITHUB_ACTION_PATH}` or an installed package. | Bundle/resolve action assets via `${GITHUB_ACTION_PATH}` or install published CLI cleanly. | External fixture repo runs `uses: surajse/VerdictCI@<ref>` without source monorepo. |
| **GAP-03** | **CRITICAL** | `packages/cli/package.json`, `packages/mcp-server/package.json`, `.github/workflows/release.yml` | CLI & MCP depend on `@verdictci/scanner` via `workspace:*`, while `release.yml` publishes only CLI & MCP. | Publish `@verdictci/scanner` first or bundle it cleanly, and test `pnpm pack` tarballs in a clean Node 22 fixture. | Clean `npm install` of packed tarballs runs `verdictci` & MCP with zero missing deps. |
| **GAP-04** | **HIGH** | `packages/mcp-server/src/tools.ts`, `packages/mcp-server/src/index.ts` | Exports tool descriptors and functions, but lacks an official MCP TypeScript SDK `stdio` server transport. | Implement official `@modelcontextprotocol/sdk` `stdio` server with validated Zod schemas. | Official MCP client discovers & invokes all read-only tools over `stdio`. |
| **GAP-05** | **HIGH** | `apps/api/src/index.ts`, `apps/api/src/auth.ts` | Default `apiKeyLookup` always returns `null`; `auth.ts` only reports env status. | Wire real Neon Postgres API key lookup, Better Auth routes, OAuth callbacks, and tenant membership checks. | Authenticated scan ingestion & cross-tenant rejection pass integration tests. |
| **GAP-06** | **HIGH** | `apps/worker/Dockerfile`, `apps/worker/src/index.ts` | Dockerfile runs `CMD ["node", "src/index.ts"]` and healthcheck is `node -e "process.exit(0)"`. `index.ts` only re-exports helpers. | Build compiled `dist/index.js`, implement real queue consumer loop, and real readiness healthcheck. | Container starts compiled JS and processes queued advisory match jobs. |
| **GAP-07** | **MEDIUM** | `packages/scanner/src/sbom.ts` | `canonicalJson()` is recursive key-sort + `JSON.stringify` ("RFC 8785-style"), and SBOM only reads top-level manifests. | Use standards-compliant RFC 8785 canonicalizer and label BOM scope honestly until lockfile parsers land. | Passes RFC 8785 test vectors; BOM states manifest-derived scope. |
| **GAP-08** | **MEDIUM** | `apps/site/` | No `apps/site/package.json` or Astro build wiring in Turborepo. | Add `apps/site/package.json` and integrate into `pnpm build`. | `pnpm build` builds the Astro site cleanly. |
| **GAP-09** | **MEDIUM** | Git branch strategy | Default remote branch / PR #1 alignment must stay explicit (`main` vs `feat/p10-v1-launch` vs `feat/p11-real-cli-mcp-action`). | Reconcile PR #1 and merge verified work to canonical `main` (requires owner approval). | Canonical `main` contains all verified commits with green CI. |

## Reconciled Phase Roadmap

0. **Phase 0 — Repository & Release Integrity** (`GAP-09`)
1. **Phase 1 — Trustworthy OSS Scanner** (`GAP-01`: `PASS`/`WARN`/`BLOCK`/`ERROR`/`INCOMPLETE`, safe path/symlink/size guards, rule precision)
2. **Phase 2 — Agent & MCP Inventory** (normalized IR for agent configs, skills, MCP servers, tools, permissions)
3. **Phase 3 — Security Policy Engine** (versioned policy schema, fail-closed validator, expiring exceptions)
4. **Phase 4 — GitHub Integration** (`GAP-02`: `${GITHUB_ACTION_PATH}` / bundled action + external consumer test)
5. **Phase 5 — Genuine MCP Server** (`GAP-04`: official SDK `stdio` transport + client tests)
6. **Phase 6 — Evidence Engine & Packaging** (`GAP-03`, `GAP-07`: RFC 8785, lockfile BOM, `pnpm pack` clean-consumer tests)
7. **Phase 7 — SaaS Control Plane** (`GAP-05`: real auth, DB persistence, tenant-isolated API & dashboard)
8. **Phase 8 — Monetization** (Dodo test-mode webhook receiver, idempotency, metering, entitlements)
9. **Phase 9 — Worker & Enterprise/CRA Evidence** (`GAP-06`: compiled worker, real queue/advisory feeds, `/ee` controls)
10. **Phase 10 — Public Launch** (`GAP-08`: Astro workspace build, docs, demo video, customer validation)
