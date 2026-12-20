import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.ts";

describe("Better Auth mount & session-protected dashboard API (P15-T2)", () => {
  it("fails closed with 503 on /api/auth/* when authHandler is not configured", async () => {
    const app = createApp();
    const res = await app.request("/api/auth/session");
    expect(res.status).toBe(503);
  });

  it("delegates /api/auth/* to configured Better Auth handler", async () => {
    const app = createApp({
      authHandler: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    });
    const res = await app.request("/api/auth/session");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("rejects unauthenticated requests to /api/v1/repos, /api/v1/scans, and /api/v1/billing", async () => {
    const app = createApp();
    expect((await app.request("/api/v1/repos")).status).toBe(401);
    expect((await app.request("/api/v1/scans?repositoryId=repo_1")).status).toBe(401);
    expect((await app.request("/api/v1/billing")).status).toBe(401);
  });

  it("scopes dashboard reads strictly to session.organizationId", async () => {
    const seenOrgs: string[] = [];
    const app = createApp({
      sessionLookup: async () => ({
        userId: "usr_1",
        organizationId: "org_verified",
      }),
      dashboardStore: {
        listRepositories: async (orgId) => {
          seenOrgs.push(orgId);
          return [{ id: "repo_1", name: "verdictci" }];
        },
        listScanRunsByRepo: async (orgId, repoId) => {
          seenOrgs.push(orgId);
          return [{ id: "scn_1", repositoryId: repoId, verdict: "PASS" }];
        },
        getSubscription: async (orgId) => {
          seenOrgs.push(orgId);
          return { tier: "STARTER", status: "active" };
        },
      },
    });

    const reposRes = await app.request("/api/v1/repos?organizationId=org_spoofed");
    expect(reposRes.status).toBe(200);
    expect((await reposRes.json()) as { organizationId: string }).toMatchObject({
      organizationId: "org_verified",
    });

    const scansRes = await app.request("/api/v1/scans?repositoryId=repo_1");
    expect(scansRes.status).toBe(200);
    expect((await scansRes.json()) as { organizationId: string }).toMatchObject({
      organizationId: "org_verified",
      repositoryId: "repo_1",
    });

    const billingRes = await app.request("/api/v1/billing");
    expect(billingRes.status).toBe(200);
    expect((await billingRes.json()) as { organizationId: string }).toMatchObject({
      organizationId: "org_verified",
    });

    expect(seenOrgs).toEqual(["org_verified", "org_verified", "org_verified"]);
  });
});
