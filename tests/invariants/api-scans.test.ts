import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.js";
import { sha256Hex } from "../../apps/api/src/middleware/api-key.js";
import type { StoredScanRecord } from "../../apps/api/src/routes/scans.js";

describe("API Scan Ingestion & Tenant Isolation Invariants (GAP-05)", () => {
  it("persists scans under server-derived organizationId and ignores spoofed orgId", async () => {
    const rawKey = "vci_live_ingest_test_12345";
    const keyHash = await sha256Hex(rawKey);
    let captured: StoredScanRecord | null = null;

    const app = createApp({
      apiKeyLookup: async (hash) =>
        hash === keyHash
          ? { organizationId: "org_verified", scopes: ["scans:write"], keyHash: hash }
          : null,
      scanStore: async (record) => {
        captured = record;
        return { id: record.id };
      },
    });

    const res = await app.request("/api/v1/scans", {
      method: "POST",
      headers: {
        authorization: `Bearer ${rawKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        organizationId: "org_spoofed_attacker",
        repositoryId: "repo_1",
        commitSha: "abc123",
        verdict: "PASS",
        readinessScore: 95,
        criticalCount: 0,
        highCount: 0,
        mediumCount: 0,
        rulesVersion: "0.1.0",
        durationMs: 42,
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as { organizationId: string; verdict: string };
    expect(body.organizationId).toBe("org_verified");
    expect(captured?.organizationId).toBe("org_verified");
  });

  it("rejects invalid scan payloads with 400", async () => {
    const rawKey = "vci_live_bad_payload_12345";
    const keyHash = await sha256Hex(rawKey);
    const app = createApp({
      apiKeyLookup: async (hash) =>
        hash === keyHash
          ? { organizationId: "org_verified", scopes: ["scans:write"], keyHash: hash }
          : null,
      scanStore: async (record) => ({ id: record.id }),
    });

    const res = await app.request("/api/v1/scans", {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey}`, "content-type": "application/json" },
      body: JSON.stringify({ verdict: "INVALID" }),
    });
    expect(res.status).toBe(400);
  });
});
