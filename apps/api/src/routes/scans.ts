export interface IngestScanInput {
  repositoryId: string;
  commitSha: string;
  verdict: "PASS" | "PASS_WITH_EVIDENCE" | "WARN" | "BLOCK" | "ERROR" | "INCOMPLETE";
  readinessScore: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  rulesVersion: string;
  durationMs: number;
}

export interface StoredScanRecord extends IngestScanInput {
  id: string;
  organizationId: string;
}

export type ScanStore = (record: StoredScanRecord) => Promise<{ id: string }>;

const VALID_VERDICTS = new Set([
  "PASS",
  "PASS_WITH_EVIDENCE",
  "WARN",
  "BLOCK",
  "ERROR",
  "INCOMPLETE",
]);

export function validateIngestScanPayload(body: unknown): IngestScanInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (typeof b.repositoryId !== "string" || !b.repositoryId.trim()) return null;
  if (typeof b.commitSha !== "string" || !b.commitSha.trim()) return null;
  if (typeof b.verdict !== "string" || !VALID_VERDICTS.has(b.verdict)) return null;
  if (typeof b.readinessScore !== "number" || b.readinessScore < 0 || b.readinessScore > 100) {
    return null;
  }
  if (typeof b.criticalCount !== "number" || b.criticalCount < 0) return null;
  if (typeof b.highCount !== "number" || b.highCount < 0) return null;
  if (typeof b.mediumCount !== "number" || b.mediumCount < 0) return null;
  if (typeof b.rulesVersion !== "string" || !b.rulesVersion.trim()) return null;
  if (typeof b.durationMs !== "number" || b.durationMs < 0) return null;

  return {
    repositoryId: b.repositoryId.trim(),
    commitSha: b.commitSha.trim(),
    verdict: b.verdict as IngestScanInput["verdict"],
    readinessScore: Math.round(b.readinessScore),
    criticalCount: Math.floor(b.criticalCount),
    highCount: Math.floor(b.highCount),
    mediumCount: Math.floor(b.mediumCount),
    rulesVersion: b.rulesVersion.trim(),
    durationMs: Math.floor(b.durationMs),
  };
}
