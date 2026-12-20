export type VexStatus = "affected" | "not_affected" | "fixed" | "under_investigation";

export type RetentionTier = "community" | "pro" | "team" | "enterprise";

export const RETENTION_DAYS: Record<RetentionTier, number> = {
  community: 7,
  pro: 365,
  team: 1825,
  enterprise: 3650,
};

export function getRetentionDays(tier: RetentionTier): number {
  return RETENTION_DAYS[tier];
}

export interface VexStatementInput {
  cveId: string;
  purl: string;
  status: VexStatus;
  justification?: string;
}

export function buildOpenVexDocument(author: string, statements: ReadonlyArray<VexStatementInput>) {
  return {
    "@context": "https://openvex.dev/ns/v0.2.0",
    author,
    version: 1,
    statements: statements.map((s) => ({
      vulnerability: { name: s.cveId },
      products: [{ "@id": s.purl }],
      status: s.status,
      ...(s.justification ? { justification: s.justification } : {}),
    })),
  };
}
