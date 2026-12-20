export type PlanTier = "FREE" | "STARTER" | "PRO" | "ENTERPRISE";

export interface PlanEntitlements {
  tier: PlanTier;
  monthlyPriceUsd: number;
  maxPrivateRepos: number;
  retentionDays: number;
  watchtowerAlerts: boolean;
  ssoAndAuditExport: boolean;
  customSlas: boolean;
}

export const ENTITLEMENT_MATRIX: Record<PlanTier, PlanEntitlements> = {
  FREE: {
    tier: "FREE",
    monthlyPriceUsd: 0,
    maxPrivateRepos: 0,
    retentionDays: 7,
    watchtowerAlerts: false,
    ssoAndAuditExport: false,
    customSlas: false,
  },
  STARTER: {
    tier: "STARTER",
    monthlyPriceUsd: 29,
    maxPrivateRepos: 5,
    retentionDays: 90,
    watchtowerAlerts: true,
    ssoAndAuditExport: false,
    customSlas: false,
  },
  PRO: {
    tier: "PRO",
    monthlyPriceUsd: 149,
    maxPrivateRepos: 50,
    retentionDays: 365,
    watchtowerAlerts: true,
    ssoAndAuditExport: true,
    customSlas: false,
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    monthlyPriceUsd: 1499,
    maxPrivateRepos: Number.POSITIVE_INFINITY,
    retentionDays: 3650,
    watchtowerAlerts: true,
    ssoAndAuditExport: true,
    customSlas: true,
  },
};

export function resolveEntitlements(
  tier: PlanTier,
  subscriptionStatus: "active" | "past_due" | "cancelled" | "refunded" | "disputed" | "none",
): PlanEntitlements {
  if (subscriptionStatus === "active" || subscriptionStatus === "past_due") {
    return ENTITLEMENT_MATRIX[tier];
  }
  return ENTITLEMENT_MATRIX.FREE;
}
