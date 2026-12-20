import { describe, expect, it } from "vitest";
import {
  PAST_DUE_GRACE_DAYS,
  computePastDueGraceEnd,
  isWithinGracePeriod,
  signDodoPayload,
  verifyDodoSignature,
} from "../../packages/billing/src/webhooks.js";

describe("Dodo Webhook & Grace Period Invariants", () => {
  it("verifies valid HMAC-SHA256 signatures and rejects tampering", () => {
    const body = JSON.stringify({ event: "subscription.renewed", id: "evt_1" });
    const secret = "whsec_test_only";
    const sig = signDodoPayload(body, secret);

    expect(verifyDodoSignature(body, sig, secret)).toBe(true);
    expect(verifyDodoSignature(body, sig, "wrong_secret")).toBe(false);
    expect(verifyDodoSignature(`${body} `, sig, secret)).toBe(false);
    expect(verifyDodoSignature(body, "", secret)).toBe(false);
  });

  it("enforces 7-day past_due grace window", () => {
    expect(PAST_DUE_GRACE_DAYS).toBe(7);
    const start = new Date("2026-01-01T00:00:00Z");
    const end = computePastDueGraceEnd(start);
    expect(end.toISOString()).toBe("2026-01-08T00:00:00.000Z");
    expect(isWithinGracePeriod(end, new Date("2026-01-07T23:59:59Z"))).toBe(true);
    expect(isWithinGracePeriod(end, new Date("2026-01-08T00:00:01Z"))).toBe(false);
  });
});
