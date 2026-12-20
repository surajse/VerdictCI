import { type Database, findApiKeyByHash } from "@verdictci/db";
import type { ApiKeyLookup } from "./api-key.js";

/**
 * Real database-backed API key lookup using SHA-256 keyHash in @verdictci/db.
 * Rejects unknown or expired keys.
 */
export function createDbApiKeyLookup(db: Database): ApiKeyLookup {
  return async (keyHash: string) => {
    const record = await findApiKeyByHash(db, keyHash);
    if (!record) return null;
    if (record.expiresAt && record.expiresAt.getTime() < Date.now()) {
      return null;
    }
    const scopes = Array.isArray(record.scopes)
      ? record.scopes.filter((s): s is string => typeof s === "string")
      : [];
    return {
      organizationId: record.organizationId,
      scopes,
      keyHash: record.keyHash,
    };
  };
}
