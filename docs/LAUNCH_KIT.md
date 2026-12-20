# VerdictCI Launch Kit (Evidence-Backed Drafts)

> **Rule**: Publish only after Checkpoints C1 (merged `main`), C2 (`npm` packages published + `v1.0.0` tag), and C3 (live API & site deployed). Do not include fabricated customer logos, testimonials, or benchmark numbers.

## Show HN
**Title**: `Show HN: VerdictCI – Open-source AI supply-chain firewall and SBOM receipt CLI`

**Body**:
We built VerdictCI (Apache 2.0 core) to catch slopsquatting, static security issues, and missing/incomplete scans before AI-generated code merges.

- Recursive local CLI (`verdictci check . --json`) with fail-closed exit codes (`0` pass, `1` block, `2` error/incomplete).
- Lockfile parsing, Levenshtein typosquat detection, and SSRF-allowlisted registry verification.
- Manifest-derived CycloneDX 1.6 SBOM generation and Ed25519 receipt signing.
- Official `@modelcontextprotocol/sdk` stdio MCP server (`@verdictci/mcp`) and portable GitHub Action.

Repo: https://github.com/surajse/VerdictCI

## Product Hunt
- **Tagline**: Proof Before Merge — AI supply-chain firewall & signed SBOM receipts.
- **Short Description**: Open-source CLI, MCP server, and GitHub Action that verify dependencies, block risky AI-generated code, and emit signed CycloneDX 1.6 manifest-derived evidence.

## Reddit (`r/netsec`, `r/typescript`)
**Title**: `Open-source CLI + MCP server to catch slopsquatting and emit fail-closed CI verdicts`

Share the exact CLI usage (`verdictci check . --json`), exit code table (`0`/`1`/`2`), and explicitly note what is currently manifest-derived (`verdictci:transitive_complete: "false"`). Invite security engineers to break it and open issues.

## X / Twitter Thread
1. AI coding agents can hallucinate packages and introduce risky changes fast. We built VerdictCI (Apache 2.0) for Proof Before Merge.
2. What it does today: recursive local scans, slopsquatting/typosquatting checks, fail-closed CI exit codes (`0`/`1`/`2`), CycloneDX 1.6 manifest-derived SBOMs, and an MCP stdio server.
3. No black-box magic, no fake compliance claims. Try it & review the code: https://github.com/surajse/VerdictCI
