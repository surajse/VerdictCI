# VerdictCI Onboarding Playbook (Day 0 → Day 7)

This playbook defines the developer activation funnel from first CLI scan to first paid subscription.

## Day 0 — First Local Proof (< 2 minutes)
- **Trigger**: Developer lands on `/`, `/docs`, or GitHub README.
- **Action**: Run `npx verdictci check . --json` (or `node packages/cli/dist/index.js check . --json`).
- **Success Event**: Receives deterministic verdict (`PASS`, `BLOCK`, or `INCOMPLETE`) with exit code `0`/`1`/`2`.
- **Follow-up**: Link directly to GitHub Action snippet so teams enforce the same check on PRs.

## Day 1 — CI Enforcement (Proof Before Merge)
- **Trigger**: Developer adds `surajse/VerdictCI@v1.0.0` to `.github/workflows/verdictci.yml`.
- **Action**: First PR runs VerdictCI and outputs a signed CycloneDX 1.6 manifest-derived SBOM summary.
- **Success Event**: Repository completes its first CI scan with zero false-positive bypasses.

## Day 3 — Public Receipt & Team Visibility
- **Trigger**: Team shares a verification receipt link (`/v/[id]`) or README badge (`/api/v1/public/badge/[org].svg`).
- **Action**: Engineering lead opens `/app` to review the risk inbox and prioritize fixes.

## Day 7 — Upgrade to Starter (\$29/mo)
- **Trigger**: Team connects private repositories or needs 90-day retention and Watchtower alerts.
- **Action**: Complete Dodo Payments checkout at `/app/billing` (`STARTER` \$29 / `PRO` \$149 / `ENTERPRISE` \$1,499).
- **Success Event**: Verified webhook resolves entitlements via `resolveEntitlements(tier, "active")`.
