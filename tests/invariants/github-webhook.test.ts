import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  parseGitHubWebhookEvent,
  verifyGitHubWebhookSignature,
} from "../../apps/api/src/routes/github-webhook.ts";

const SECRET = "test-github-webhook-secret-2026";
const PAYLOAD = JSON.stringify({
  action: "opened",
  repository: { full_name: "surajse/VerdictCI" },
  installation: { id: 42 },
});

function sign(body: string, secret = SECRET): string {
  return `sha256=${createHmac("sha256", secret).update(body, "utf8").digest("hex")}`;
}

describe("GitHub App webhook verification (P13-T3)", () => {
  it("accepts a valid x-hub-signature-256 HMAC-SHA256 signature", async () => {
    const valid = await verifyGitHubWebhookSignature(PAYLOAD, sign(PAYLOAD), SECRET);
    expect(valid).toBe(true);
  });

  it("rejects missing, malformed, or wrong-secret signatures", async () => {
    expect(await verifyGitHubWebhookSignature(PAYLOAD, undefined, SECRET)).toBe(false);
    expect(await verifyGitHubWebhookSignature(PAYLOAD, "sha1=deadbeef", SECRET)).toBe(false);
    expect(await verifyGitHubWebhookSignature(PAYLOAD, "sha256=not-hex", SECRET)).toBe(false);
    expect(await verifyGitHubWebhookSignature(PAYLOAD, sign(PAYLOAD, "wrong-secret"), SECRET)).toBe(
      false,
    );
    expect(await verifyGitHubWebhookSignature(PAYLOAD, sign(`${PAYLOAD} `), SECRET)).toBe(false);
    expect(await verifyGitHubWebhookSignature(PAYLOAD, sign(PAYLOAD), "")).toBe(false);
  });

  it("parses valid webhook events and fails closed on missing event or invalid JSON", () => {
    expect(parseGitHubWebhookEvent("pull_request", "deliv-1", PAYLOAD)).toEqual({
      event: "pull_request",
      deliveryId: "deliv-1",
      action: "opened",
      repositoryFullName: "surajse/VerdictCI",
      installationId: 42,
    });
    expect(parseGitHubWebhookEvent(undefined, "deliv-1", PAYLOAD)).toBeNull();
    expect(parseGitHubWebhookEvent("pull_request", "deliv-1", "{bad-json")).toBeNull();
  });
});
