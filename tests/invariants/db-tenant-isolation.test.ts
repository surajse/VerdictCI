import { describe, expect, it } from "vitest";
import { assertTenantOrgId, createTenantRepo } from "../../packages/db/src/tenant.js";

describe("Database Tenant Isolation Invariants", () => {
  it("rejects empty or whitespace-only organizationId", () => {
    expect(() => assertTenantOrgId("")).toThrow("TENANT_ISOLATION_ERROR");
    expect(() => assertTenantOrgId("   ")).toThrow("TENANT_ISOLATION_ERROR");
  });

  it("trims and returns valid organizationId", () => {
    expect(assertTenantOrgId("  org_123  ")).toBe("org_123");
  });

  it("rejects createTenantRepo without a valid organizationId", () => {
    const fakeDb = {} as Parameters<typeof createTenantRepo>[0];
    expect(() => createTenantRepo(fakeDb, "")).toThrow("TENANT_ISOLATION_ERROR");
  });

  it("binds organizationId onto the tenant repo helper", () => {
    const fakeDb = {} as Parameters<typeof createTenantRepo>[0];
    const repo = createTenantRepo(fakeDb, "org_acme");
    expect(repo.organizationId).toBe("org_acme");
  });
});
