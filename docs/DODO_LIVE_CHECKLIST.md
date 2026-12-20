# Dodo Payments Live-Mode Checklist (Checkpoint C4)

> **Important**: Never commit live API keys or webhook secrets into Git. All credential changes below are operator-only actions performed in the Dodo Payments dashboard and via `wrangler secret put`.

## Prerequisites (Test Mode Verified)
- `packages/billing/src/entitlements.ts` passes `tests/invariants/billing-entitlements.test.ts` (`FREE` \$0 / `STARTER` \$29 / `PRO` \$149 / `ENTERPRISE` \$1,499).
- Zero GPL-3.0 `BillingSDK` dependencies (`pnpm license:check` passes).
- Constant-time HMAC-SHA256 webhook verification passes `tests/invariants/billing-webhooks.test.ts`.

## Step 1 — Complete Dodo KYC & Business Profile
1. Sign in to the Dodo Payments dashboard and complete identity/business verification (KYC).
2. Confirm payout bank details, tax settings, and merchant descriptor (`VerdictCI`).
3. Verify the live product catalog matches the frozen pricing tiers:
   - **Starter**: \$29/mo (20-year `subscription_period`)
   - **Pro**: \$149/mo (20-year `subscription_period`)
   - **Enterprise**: \$1,499/mo (20-year `subscription_period`)

## Step 2 — Configure Live Webhook Endpoint & Secrets
1. Create a live webhook endpoint pointing to `https://api.verdictci.com/api/v1/webhooks/dodo`.
2. Subscribe to subscription lifecycle events (`subscription.active`, `subscription.past_due`, `subscription.cancelled`, `payment.succeeded`, `payment.failed`).
3. Provision secrets via Cloudflare Wrangler (never paste into chat or `.env`):
   ```bash
   wrangler secret put DODO_API_KEY
   wrangler secret put DODO_WEBHOOK_SECRET
   wrangler secret put DODO_PAYMENTS_ENVIRONMENT # set to: live_mode
   ```

## Step 3 — First \$29 Self-Checkout Verification
1. Complete one real \$29 Starter checkout using an operator card.
2. Verify the webhook event returns HTTP `200`, deduplicates on replay, and resolves entitlements to `STARTER`.
3. Verify customer portal access and cancel/refund handling.
4. Record the live verification date and webhook event ID (not the secret) in `STATE.md`.
