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
