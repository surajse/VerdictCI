import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Portable GitHub Action Invariants (GAP-02)", () => {
  it("resolves CLI via GITHUB_ACTION_PATH instead of consumer workspace paths", () => {
    const actionYaml = fs.readFileSync(path.resolve(process.cwd(), "action.yml"), "utf8");
    expect(actionYaml).toContain("${GITHUB_ACTION_PATH}/packages/cli/dist/index.js");
    expect(actionYaml).toContain("verdict=ERROR");
    expect(actionYaml).not.toContain("node packages/cli/dist/index.js");
  });

  it("executes compiled CLI from an external consumer working directory", () => {
    const actionRoot = process.cwd();
    const cliBin = path.join(actionRoot, "packages/cli/dist/index.js");
    const consumerDir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-consumer-"));
    try {
      fs.writeFileSync(path.join(consumerDir, "index.ts"), "export const ok = true;\n", "utf8");
      const res = spawnSync("node", [cliBin, "check", ".", "--json"], {
        cwd: consumerDir,
        encoding: "utf8",
        timeout: 10000,
      });
      expect(res.status).toBe(0);
      const parsed = JSON.parse(res.stdout) as { verdict: string; filesScanned: number };
      expect(parsed.verdict).toBe("PASS");
      expect(parsed.filesScanned).toBe(1);
    } finally {
      fs.rmSync(consumerDir, { recursive: true, force: true });
    }
  });
});
