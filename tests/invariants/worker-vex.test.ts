import { describe, expect, it } from "vitest";
import { buildOpenVexDocument, getRetentionDays } from "../../apps/worker/src/vex.js";

describe("OpenVEX & R2 Retention Invariants", () => {
  it("maps retention tiers to 7d / 1y / 5y / 10y", () => {
    expect(getRetentionDays("community")).toBe(7);
    expect(getRetentionDays("pro")).toBe(365);
    expect(getRetentionDays("team")).toBe(1825);
    expect(getRetentionDays("enterprise")).toBe(3650);
  });

  it("builds a valid OpenVEX v0.2.0 document", () => {
    const doc = buildOpenVexDocument("verdictci.com", [
      {
        cveId: "CVE-2026-0001",
        purl: "pkg:npm/next@15.0.0",
        status: "not_affected",
        justification: "vulnerable_code_not_in_execute_path",
      },
    ]);
    expect(doc["@context"]).toBe("https://openvex.dev/ns/v0.2.0");
    expect(doc.statements).toHaveLength(1);
    expect(doc.statements[0]?.status).toBe("not_affected");
  });
});
