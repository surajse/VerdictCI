import { describe, expect, it } from "vitest";
import {
  DODO_SUBSCRIPTION_PERIOD_MONTHS,
  PLAN_CATALOG,
  calculateOverageUsd,
} from "../../packages/billing/src/plans.js";

describe("Dodo Payments Billing Plan Invariants", () => {
  it("enforces 20-year (240 months) subscription_period on all plans", () => {
    expect(DODO_SUBSCRIPTION_PERIOD_MONTHS).toBe(240);
    for (const plan of Object.values(PLAN_CATALOG)) {
      expect(plan.subscriptionPeriodMonths).toBe(240);
    }
  });

  it("matches VerdictCI pricing and metered overage rates", () => {
    expect(PLAN_CATALOG.pro.monthlyPriceUsd).toBe(29);
    expect(PLAN_CATALOG.team.monthlyPriceUsd).toBe(149);
    expect(calculateOverageUsd("pro", 5100)).toBe(1);
    expect(calculateOverageUsd("team", 51000)).toBe(8);
    expect(calculateOverageUsd("community", 1000)).toBe(0);
  });
});
