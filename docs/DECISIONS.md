# VerdictCI — Architecture & Engineering Decisions (`DECISIONS.md`)

## ADR-001: Preserve Apache-2.0 Core & `/ee` Commercial Boundary
- **Status:** Accepted (2026-12-20)
- **Context:** The attached `VerdictCI-Startup-Blueprint-2026-12-20.zip` carries its own document license.
- **Decision:** Keep the blueprint ZIP license scoped strictly to `docs/blueprint-2026-12-20/`. Never replace the repository's root Apache-2.0 `LICENSE` or `ee/LICENSE.enterprise`.

## ADR-002: Explicit 5-State Scanner Verdict Semantics
- **Status:** Accepted (2026-12-20)
- **Context:** Prototype `runCheckPath()` returned `PASS_WITH_EVIDENCE` for missing target paths.
- **Decision:** All scanner entrypoints must distinguish `PASS`, `WARN`, `BLOCK`, `ERROR`, and `INCOMPLETE`. Missing paths, unreadable directories, and scanner faults must never return `PASS`.

## ADR-003: Status Taxonomy Separation
- **Status:** Accepted (2026-12-20)
- **Context:** Previous ledger entries marked tasks `[x]` based on local verification only, conflating implementation with CI verification, deployment, and public release.
- **Decision:** Track tasks using distinct states: `NOT STARTED`, `IN PROGRESS`, `BLOCKED`, `IMPLEMENTED`, `LOCAL-VERIFIED`, `CI-VERIFIED`, `STAGING-VERIFIED`, `RELEASED`.

## ADR-004: Zero-Stub, Offline-First Initial Wedge
- **Status:** Accepted (2026-12-20)
- **Context:** Per `00-EXECUTIVE-DECISION.md`, the initial wedge is a trustworthy offline-by-default GitHub PR & CLI security control plane for AI coding agents, MCP configs, skills, and dependencies.
- **Decision:** Prioritize making the OSS CLI, Action, MCP server, and tarball packaging genuinely runnable and externally verified before claiming hosted SaaS, CRA certification, or production billing readiness.
