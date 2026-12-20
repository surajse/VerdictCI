# GitHub Marketplace Listing — VerdictCI Security

**Action Name:** VerdictCI Security — AI Supply-Chain Firewall
**Category:** Security · Code quality
**Branding:** `shield` / `blue`
**License:** Apache-2.0

## Summary

Offline-first AI code security verification, slopsquatting firewall, and manifest-derived CycloneDX 1.6 SBOM/AIBOM attestation for pull requests and CI.

## 6-Line Consumer Workflow

```yaml
name: VerdictCI
on: [pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: surajse/VerdictCI@v1.0.0
        with:
          target-path: .
```

## Outputs

- `verdict`: `PASS` | `PASS_WITH_EVIDENCE` | `WARN` | `BLOCK` | `ERROR` | `INCOMPLETE`
- Artifact file: `verdictci-sbom.cdx.json` (manifest-derived CycloneDX 1.6)

## Pre-Publish Checklist (Owner Action)

1. Confirm `v1.0.0` release tag points to merged `main`.
2. Verify external consumer repo test passes.
3. Open GitHub Release → check **Publish this Action to the GitHub Marketplace**.
