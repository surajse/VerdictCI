import { and, eq } from "drizzle-orm";
import type { Database } from "./index.js";
import {
  apiKeys,
  findings,
  orgSubscriptions,
  repositories,
  sbomComponents,
  scanRuns,
} from "./schema.js";

/**
 * Ensures a non-empty organizationId is provided before executing any tenant-scoped query.
 * Prevents accidental cross-tenant data exposure.
 */
export function assertTenantOrgId(organizationId: string): string {
  const trimmed = organizationId.trim();
  if (!trimmed) {
    throw new Error("TENANT_ISOLATION_ERROR: non-empty organizationId is required.");
  }
  return trimmed;
}

export async function findApiKeyByHash(db: Database, keyHash: string) {
  const rows = await db.select().from(apiKeys).where(eq(apiKeys.keyHash, keyHash)).limit(1);
  return rows[0] ?? null;
}

export interface InsertScanRunInput {
  id: string;
  organizationId: string;
  repositoryId: string;
  commitSha: string;
  verdict: string;
  readinessScore: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  rulesVersion: string;
  durationMs: number;
}

export async function insertScanRun(db: Database, input: InsertScanRunInput) {
  const orgId = assertTenantOrgId(input.organizationId);
  const rows = await db
    .insert(scanRuns)
    .values({
      id: input.id,
      organizationId: orgId,
      repositoryId: input.repositoryId,
      commitSha: input.commitSha,
      verdict: input.verdict,
      readinessScore: input.readinessScore,
      criticalCount: input.criticalCount,
      highCount: input.highCount,
      mediumCount: input.mediumCount,
      rulesVersion: input.rulesVersion,
      durationMs: input.durationMs,
    })
    .returning({ id: scanRuns.id });
  return rows[0] ?? { id: input.id };
}

export async function findPublicReceiptById(db: Database, id: string) {
  const trimmed = id.trim();
  if (!trimmed) return null;
  const rows = await db
    .select({
      id: scanRuns.id,
      verdict: scanRuns.verdict,
      readinessScore: scanRuns.readinessScore,
      rulesVersion: scanRuns.rulesVersion,
      isPublicReceipt: scanRuns.isPublicReceipt,
      dsseEnvelopeJson: scanRuns.dsseEnvelopeJson,
    })
    .from(scanRuns)
    .where(and(eq(scanRuns.id, trimmed), eq(scanRuns.isPublicReceipt, true)))
    .limit(1);
  return rows[0] ?? null;
}

export function createTenantRepo(db: Database, organizationId: string) {
  const orgId = assertTenantOrgId(organizationId);

  return {
    organizationId: orgId,

    listRepositories() {
      return db.select().from(repositories).where(eq(repositories.organizationId, orgId));
    },

    getRepositoryById(repositoryId: string) {
      return db
        .select()
        .from(repositories)
        .where(and(eq(repositories.organizationId, orgId), eq(repositories.id, repositoryId)));
    },

    listScanRunsByRepo(repositoryId: string) {
      return db
        .select()
        .from(scanRuns)
        .where(and(eq(scanRuns.organizationId, orgId), eq(scanRuns.repositoryId, repositoryId)));
    },

    listFindingsByScan(scanRunId: string) {
      return db
        .select()
        .from(findings)
        .where(and(eq(findings.organizationId, orgId), eq(findings.scanRunId, scanRunId)));
    },

    listSbomComponentsByRepo(repositoryId: string) {
      return db
        .select()
        .from(sbomComponents)
        .where(
          and(
            eq(sbomComponents.organizationId, orgId),
            eq(sbomComponents.repositoryId, repositoryId),
          ),
        );
    },

    getSubscription() {
      return db.select().from(orgSubscriptions).where(eq(orgSubscriptions.organizationId, orgId));
    },

    listApiKeys() {
      return db.select().from(apiKeys).where(eq(apiKeys.organizationId, orgId));
    },
  };
}
