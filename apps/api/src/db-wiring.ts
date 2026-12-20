import {
  type Database,
  createDb,
  createTenantRepo,
  findPublicReceiptById,
  insertScanRun,
} from "@verdictci/db";
import { createDbApiKeyLookup } from "./middleware/api-key-db.js";
import type { ApiKeyLookup } from "./middleware/api-key.js";
import type { ScanStore } from "./routes/scans.js";

export interface DbReceiptRecord {
  id: string;
  verdict: string;
  readinessScore: number;
  rulesVersion: string;
  isPublicReceipt: boolean;
  dsseEnvelopeJson: unknown;
}

export interface DashboardStore {
  listRepositories: (organizationId: string) => Promise<unknown[]>;
  listScanRunsByRepo: (organizationId: string, repositoryId: string) => Promise<unknown[]>;
  getSubscription: (organizationId: string) => Promise<unknown | null>;
}

export interface DbAdapters {
  apiKeyLookup: ApiKeyLookup;
  scanStore: ScanStore;
  receiptLookup: (id: string) => Promise<DbReceiptRecord | null>;
  dashboardStore: DashboardStore;
}

export interface DbEnvBindings {
  DATABASE_URL?: string;
  HYPERDRIVE?: { connectionString?: string };
}

export function createDbAdapters(db: Database): DbAdapters {
  return {
    apiKeyLookup: createDbApiKeyLookup(db),
    scanStore: async (record) => insertScanRun(db, record),
    receiptLookup: async (id) => {
      const row = await findPublicReceiptById(db, id);
      if (!row || !row.isPublicReceipt) return null;
      return {
        id: row.id,
        verdict: row.verdict,
        readinessScore: row.readinessScore,
        rulesVersion: row.rulesVersion,
        isPublicReceipt: row.isPublicReceipt,
        dsseEnvelopeJson: row.dsseEnvelopeJson,
      };
    },
    dashboardStore: {
      listRepositories: async (organizationId) => {
        const repo = createTenantRepo(db, organizationId);
        return repo.listRepositories();
      },
      listScanRunsByRepo: async (organizationId, repositoryId) => {
        const repo = createTenantRepo(db, organizationId);
        return repo.listScanRunsByRepo(repositoryId);
      },
      getSubscription: async (organizationId) => {
        const repo = createTenantRepo(db, organizationId);
        const rows = await repo.getSubscription();
        return rows[0] ?? null;
      },
    },
  };
}

export function resolveDatabaseUrl(env: DbEnvBindings | undefined): string | null {
  const hyperdriveUrl = env?.HYPERDRIVE?.connectionString?.trim();
  if (hyperdriveUrl) return hyperdriveUrl;
  const directUrl = env?.DATABASE_URL?.trim();
  if (directUrl) return directUrl;
  return null;
}

export function createDbAdaptersFromEnv(env: DbEnvBindings | undefined): DbAdapters | null {
  const url = resolveDatabaseUrl(env);
  if (!url) return null;
  const db = createDb(url);
  return createDbAdapters(db);
}
