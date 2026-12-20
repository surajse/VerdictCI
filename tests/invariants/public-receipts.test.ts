import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.js";

describe("Public Receipt Lookup Invariants (P13-T2)", () => {
  it("returns 200 with envelope metadata for public receipts", async () => {
    const app = createApp({
      receiptLookup: async (id) =>
        id === "rcpt_public_1"
          ? {
              id,
              verdict: "PASS_WITH_EVIDENCE",
              readinessScore: 98,
              rulesVersion: "1.0.0",
              isPublicReceipt: true,
              dsseEnvelopeJson: { algorithm: "ed25519" },
            }
          : null,
    });

    const res = await app.request("/api/v1/public/receipts/rcpt_public_1");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { id: string; verdict: string; readinessScore: number };
    expect(body.id).toBe("rcpt_public_1");
    expect(body.verdict).toBe("PASS_WITH_EVIDENCE");
    expect(body.readinessScore).toBe(98);
  });

  it("returns 404 for private receipts (never leaks private data)", async () => {
    const app = createApp({
      receiptLookup: async (id) => ({
        id,
        verdict: "BLOCK",
        readinessScore: 40,
        rulesVersion: "1.0.0",
        isPublicReceipt: false,
        dsseEnvelopeJson: { secret: true },
      }),
    });

    const res = await app.request("/api/v1/public/receipts/rcpt_private_1");
    expect(res.status).toBe(404);
  });

  it("returns 404 when receipt is missing", async () => {
    const app = createApp({ receiptLookup: async () => null });
    const res = await app.request("/api/v1/public/receipts/rcpt_missing");
    expect(res.status).toBe(404);
  });
});
