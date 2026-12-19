# VerdictCI Open-Source Licensing Promise (`LICENSING_PROMISE.md`)

1. **Apache 2.0 Forever Core**: Everything outside `/ee/` (`packages/scanner`, `packages/cli`, `packages/mcp-server`, `apps/api`, `apps/web`, `apps/site`, `apps/worker`, `packages/db`) is permanently licensed under **Apache 2.0**. We will never relicense the core to BSL, SSPL, or AGPL.
2. **No Contributor License Agreement (CLA) Trap**: Contributions use **Developer Certificate of Origin (DCO 1.1)** (`git commit -s`), never an asymmetric corporate CLA.
3. **Clean Commercial Boundary**: Paid self-hosted enterprise features live strictly in `/ee/` under `ee/LICENSE.enterprise`.
4. **Zero GPL Contamination**: No GPL-3.0 packages (including `BillingSDK`) may be vendored into the Apache 2.0 frontend or core packages.
5. **Zero Source-Code Training Guarantee**: VerdictCI never uploads or trains AI models on private customer source code.
