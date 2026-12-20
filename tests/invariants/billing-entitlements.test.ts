import { describe, expect, it } from "vitest";
import {
  ENTITLEMENT_MATRIX,
  resolveEntitlements,
} from "../../packages/billing/src/entitlements.ts";

describe("Dodo billing entitlement matrix (P13-T5)", () => {
  it("matches the frozen v2 pricing tiers ($0 / $29 / $149 / $1,499)", () => {
    expect(ENTITLEMENT_MATRIX.FREE.monthlyPriceUsd).toBe(0);
    expect(ENTITLEMENT_MATRIX.STARTER.monthlyPriceUsd).toBe(29);
    expect(ENTITLEMENT_MATRIX.PRO.monthlyPriceUsd).toBe(149);
    expect(ENTITLEMENT_MATRIX.ENTERPRISE.monthlyPriceUsd).toBe(1499);
  });

  it("grants paid entitlements only for active or past_due grace subscriptions", () => {
    expect(resolveEntitlements("STARTER", "active").maxPrivateRepos).toBe(5);
    expect(resolveEntitlements("PRO", "past_due").watchtowerAlerts).toBe(true);
    expect(resolveEntitlements("ENTERPRISE", "cancelled").tier).toBe("FREE");
    expect(resolveEntitlements("PRO", "refunded").tier).toBe("FREE");
    expect(resolveEntitlements("STARTER", "disputed").tier).toBe("FREE");
    expect(resolveEntitlements("PRO", "none").tier).toBe("FREE");
  });
});
