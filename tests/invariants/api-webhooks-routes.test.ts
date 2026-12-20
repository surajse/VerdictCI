import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.ts";

const DODO_SECRET = "dodo_test_secret_123";
const GH_SECRET = "gh_test_secret_456";

function hmacHex(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body, "utf8").digest("hex");
}

describe("Mounted webhook routes (P15-T3)", () => {
  it("verifies, deduplicates, and computes 7-day past_due grace on POST /api/v1/webhooks/dodo", async () => {
    const seen = new Set<string>();
    const app = createApp({
      dodoWebhookSecret: DODO_SECRET,
      onDodoWebhook: async (event) => {
        if (seen.has(event.eventId)) return { duplicate: true };
        seen.add(event.eventId);
        return { duplicate: false };
      },
    });

    const payload = JSON.stringify({
      id: "evt_001",
      type: "subscription.past_due",
      data: { metadata: { organizationId: "org_1" } },
    });
    const sig = hmacHex(payload, DODO_SECRET);

    const badRes = await app.request("/api/v1/webhooks/dodo", {
      method: "POST",
      headers: { "webhook-signature": hmacHex(payload, "wrong") },
      body: payload,
    });
    expect(badRes.status).toBe(401);

    const firstRes = await app.request("/api/v1/webhooks/dodo", {
      method: "POST",
      headers: { "webhook-signature": sig },
      body: payload,
    });
    expect(firstRes.status).toBe(200);
    const firstBody = (await firstRes.json()) as {
      ok: boolean;
      duplicate: boolean;
      status: string;
      pastDueGraceEndsAt: string | null;
    };
    expect(firstBody.ok).toBe(true);
    expect(firstBody.duplicate).toBe(false);
    expect(firstBody.status).toBe("past_due");
    expect(firstBody.pastDueGraceEndsAt).not.toBeNull();

    const replayRes = await app.request("/api/v1/webhooks/dodo", {
      method: "POST",
      headers: { "webhook-signature": sig },
      body: payload,
    });
    expect(replayRes.status).toBe(200);
    expect(((await replayRes.json()) as { duplicate: boolean }).duplicate).toBe(true);
  });

  it("verifies signature and parses event on POST /api/v1/webhooks/github", async () => {
    const app = createApp({ githubWebhookSecret: GH_SECRET });
    const payload = JSON.stringify({
      action: "opened",
      repository: { full_name: "surajse/VerdictCI" },
      installation: { id: 99 },
    });
    const sig = `sha256=${hmacHex(payload, GH_SECRET)}`;

    const badRes = await app.request("/api/v1/webhooks/github", {
      method: "POST",
      headers: {
        "x-github-event": "pull_request",
        "x-hub-signature-256": "sha256=invalid",
      },
      body: payload,
    });
    expect(badRes.status).toBe(401);

    const okRes = await app.request("/api/v1/webhooks/github", {
      method: "POST",
      headers: {
        "x-github-event": "pull_request",
        "x-github-delivery": "deliv_99",
        "x-hub-signature-256": sig,
      },
      body: payload,
    });
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({
      ok: true,
      event: "pull_request",
      deliveryId: "deliv_99",
      repositoryFullName: "surajse/VerdictCI",
    });
  });
});
