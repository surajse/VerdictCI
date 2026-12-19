import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.js";
import { extractBearerToken, sha256Hex } from "../../apps/api/src/middleware/api-key.js";

describe("API Health & Key Middleware Invariants", () => {
  it("returns ok from GET /api/v1/health", async () => {
    const app = createApp();
    const res = await app.request("/api/v1/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; service: string; version: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("verdictci-api");
    expect(body.version).toBe("0.1.0");
  });

  it("rejects missing or non-vci_live_ Bearer tokens with 401", async () => {
    expect(extractBearerToken(undefined)).toBeNull();
    expect(extractBearerToken("Bearer bad_prefix_123")).toBeNull();

    const app = createApp();
    const res = await app.request("/api/v1/scans/ping", { method: "POST" });
    expect(res.status).toBe(401);
  });

  it("accepts a valid hashed API key with required scope", async () => {
    const rawKey = "vci_live_test_secret_key_12345";
    const expectedHash = await sha256Hex(rawKey);
    const app = createApp({
      apiKeyLookup: async (hash) =>
        hash === expectedHash
          ? { organizationId: "org_acme", scopes: ["scans:write"], keyHash: hash }
          : null,
    });

    const res = await app.request("/api/v1/scans/ping", {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; organizationId: string };
    expect(body).toEqual({ ok: true, organizationId: "org_acme" });
  });

  it("rejects a valid API key missing the required scope with 403", async () => {
    const rawKey = "vci_live_readonly_12345";
    const expectedHash = await sha256Hex(rawKey);
    const app = createApp({
      apiKeyLookup: async (hash) =>
        hash === expectedHash
          ? { organizationId: "org_acme", scopes: ["sbom:read"], keyHash: hash }
          : null,
    });

    const res = await app.request("/api/v1/scans/ping", {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey}` },
    });
    expect(res.status).toBe(403);
  });
});
