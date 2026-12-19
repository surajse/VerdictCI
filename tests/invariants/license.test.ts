import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const LICENSE_CHECK = path.resolve(process.cwd(), "scripts/license-check.mjs");

describe("Apache 2.0 License Hygiene Invariants", () => {
  it("passes with zero GPL-3.0 or BillingSDK dependencies", () => {
    const res = spawnSync("node", [LICENSE_CHECK], {
      encoding: "utf8",
      timeout: 5000,
    });
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("PASSED");
  });
});
