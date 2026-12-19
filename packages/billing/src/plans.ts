export type PlanTier = "community" | "pro" | "team";

/**
 * Mandatory Dodo Payments invariant: subscription_period MUST be 20 years (240 months),
 * never 1 month, so renewals are not prematurely terminated.
 */
export const DODO_SUBSCRIPTION_PERIOD_MONTHS = 240;

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  monthlyPriceUsd: number;
  subscriptionPeriodMonths: number;
  includedScansPerCycle: number;
  overageRateUsdPerScan: number;
}

export const PLAN_CATALOG: Record<PlanTier, PlanDefinition> = {
  community: {
    tier: "community",
    name: "Community",
    monthlyPriceUsd: 0,
    subscriptionPeriodMonths: DODO_SUBSCRIPTION_PERIOD_MONTHS,
    includedScansPerCycle: 500,
    overageRateUsdPerScan: 0,
  },
  pro: {
    tier: "pro",
    name: "Pro",
    monthlyPriceUsd: 29,
    subscriptionPeriodMonths: DODO_SUBSCRIPTION_PERIOD_MONTHS,
    includedScansPerCycle: 5000,
    overageRateUsdPerScan: 0.01,
  },
  team: {
    tier: "team",
    name: "Team",
    monthlyPriceUsd: 149,
    subscriptionPeriodMonths: DODO_SUBSCRIPTION_PERIOD_MONTHS,
    includedScansPerCycle: 50000,
    overageRateUsdPerScan: 0.008,
  },
};

export function calculateOverageUsd(tier: PlanTier, scansUsed: number): number {
  const plan = PLAN_CATALOG[tier];
  const extra = Math.max(0, scansUsed - plan.includedScansPerCycle);
  return Number((extra * plan.overageRateUsdPerScan).toFixed(4));
}
