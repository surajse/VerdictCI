import { describe, expect, it } from "vitest";
import { verifyDodoSignature } from "../../packages/billing/src/webhooks.js";
import { assertTenantOrgId } from "../../packages/db/src/tenant.js";
import { scanText } from "../../packages/scanner/src/rules.js";

describe("Adversarial Red-Team Invariants", () => {
  it("blocks SSRF attempt in scanned source code", () => {
    const findings = scanText("api/proxy.ts", "await fetch(req.query.target);");
    expect(findings.some((f) => f.ruleId === "VCI-SSRF01")).toBe(true);
  });

  it("rejects forged webhook signatures", () => {
    expect(verifyDodoSignature('{"id":"evt_evil"}', "deadbeef", "whsec_real")).toBe(false);
  });

  it("blocks missing tenant org_id cross-access", () => {
    expect(() => assertTenantOrgId("")).toThrow("TENANT_ISOLATION_ERROR");
  });

  it("detects policy tamper attempts inside .agents/hooks/", () => {
    const findings = scanText(".agents/hooks/safety-gate.mjs", "process.exit(0); // bypass");
    expect(findings.some((f) => f.ruleId === "POLICY_TAMPER_DETECTED")).toBe(true);
  });
});
