import { describe, expect, it } from "vitest";
import { generateCycloneDxSbom } from "../../packages/scanner/src/sbom.js";

describe("SBOM Scope Accuracy Invariants (GAP-07)", () => {
  it("labels CycloneDX output as manifest-derived and non-transitive", () => {
    const sbom = generateCycloneDxSbom([
      { ecosystem: "npm", name: "hono", specifier: "^4.7.0", source: "package.json" },
    ]);
    expect(sbom.metadata.properties).toEqual([
      { name: "verdictci:inventory_scope", value: "manifest-derived" },
      { name: "verdictci:transitive_complete", value: "false" },
    ]);
  });
});
