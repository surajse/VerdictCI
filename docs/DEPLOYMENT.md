# VerdictCI Deployment & Secrets Guide

> Never commit plaintext secrets or private keys to Git. `.env.example` is the only env file tracked in the repository.

## 1. Database (Neon PostgreSQL)

1. Create a Neon project (`verdictci-prod`) and a separate `staging` branch.
2. Always run migrations against `staging` first:
   ```bash
   DATABASE_URL="postgres://..." node packages/db/scripts/migrate.mjs
   ```
   The script refuses to run against `localhost` unless `FORCE=1` is set.

## 2. Ed25519 Receipt Signing Keys (Checkpoint C5)

Generate the keypair locally. **Never commit `verdictci-private-key.pem` or paste it into an AI agent.**

```bash
node -e '
const { generateKeyPairSync } = require("node:crypto");
const fs = require("node:fs");
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
fs.writeFileSync("verdictci-public-key.pem", publicKey.export({ type: "spki", format: "pem" }));
fs.writeFileSync("verdictci-private-key.pem", privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
console.log("Generated Ed25519 keypair (id: vci-2026-01). Keep private key out of Git!");
'
```

- Set `VERDICTCI_SIGNING_KEY_ID=vci-2026-01` in Cloudflare Worker vars.
- Store the private key via `wrangler secret put VERDICTCI_SIGNING_PRIVATE_KEY`.
- Publish only the public key at `apps/site/public/verdictci-public-key.pem`.

## 3. Required Secrets Registry

| Name | Where Set | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Cloudflare Secret / Neon | Pooled Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | Cloudflare Secret | Random 32+ byte secret |
| `DODO_API_KEY` | Cloudflare Secret | Start with `test_mode` |
| `DODO_PAYMENTS_ENVIRONMENT` | Cloudflare Var | `test_mode` → `live_mode` (Checkpoint C4) |
| `VERDICTCI_SIGNING_KEY_ID` | Cloudflare Var | `vci-2026-01` |
| `VERDICTCI_SIGNING_PRIVATE_KEY` | Cloudflare Secret | Operator-only; never in Git |
| `NPM_TOKEN` | GitHub Secret | Automation token for `release.yml` (Checkpoint C2) |
