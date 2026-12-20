import { describe, expect, it } from "vitest";
import { resolveDatabaseUrl } from "../../apps/api/src/db-wiring.ts";
import worker, { createApp } from "../../apps/api/src/index.ts";

describe("API Neon/Hyperdrive DB wiring (P15-T1)", () => {
  it("prefers HYPERDRIVE connectionString over direct DATABASE_URL", () => {
    expect(
      resolveDatabaseUrl({
        DATABASE_URL: "postgres://direct.example/db",
        HYPERDRIVE: { connectionString: "postgres://hyperdrive.example/db" },
      }),
    ).toBe("postgres://hyperdrive.example/db");

    expect(
      resolveDatabaseUrl({
        DATABASE_URL: "postgres://direct.example/db",
      }),
    ).toBe("postgres://direct.example/db");

    expect(resolveDatabaseUrl({})).toBeNull();
    expect(resolveDatabaseUrl({ DATABASE_URL: "   " })).toBeNull();
  });

  it("fails closed on default Worker export when no DB binding is configured", async () => {
    const scanRes = await worker.fetch(
      new Request("https://api.verdictci.com/api/v1/scans", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer vci_test_unconfigured",
        },
        body: JSON.stringify({}),
      }),
      {},
    );
    expect(scanRes.status).toBe(401);

    const receiptRes = await worker.fetch(
      new Request("https://api.verdictci.com/api/v1/public/receipts/scn_missing"),
      {},
    );
    expect(receiptRes.status).toBe(404);
  });

  it("serves health check through default Worker export", async () => {
    const res = await worker.fetch(new Request("https://api.verdictci.com/api/v1/health"), {});
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; service: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("verdictci-api");
  });

  it("wires injected receiptLookup and scanStore cleanly in createApp", async () => {
    const app = createApp({
      apiKeyLookup: async () => ({
        organizationId: "org_test",
        scopes: ["scans:write"],
        keyHash: "hash_test",
      }),
      scanStore: async (record) => ({ id: record.id }),
      receiptLookup: async (id) =>
        id === "scn_ok"
          ? {
              id,
              verdict: "PASS",
              readinessScore: 95,
              rulesVersion: "1.0.0",
              isPublicReceipt: true,
              dsseEnvelopeJson: { payloadType: "application/vnd.in-toto+json" },
            }
          : null,
    });

    const receiptRes = await app.request("/api/v1/public/receipts/scn_ok");
    expect(receiptRes.status).toBe(200);
    const receiptBody = (await receiptRes.json()) as { id: string; verdict: string };
    expect(receiptBody.id).toBe("scn_ok");
    expect(receiptBody.verdict).toBe("PASS");
  });
});
