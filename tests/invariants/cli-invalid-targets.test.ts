import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const CLI_BIN = path.resolve(process.cwd(), "packages/cli/dist/index.js");

describe("CLI Fail-Closed Invalid Target Invariants (GAP-01)", () => {
  it("returns ERROR and exit code 2 for a missing target path", () => {
    const missing = path.join(os.tmpdir(), "verdictci-does-not-exist-xyz-123");
    const res = spawnSync("node", [CLI_BIN, "check", missing, "--json"], {
      encoding: "utf8",
      timeout: 10000,
    });
    expect(res.status).toBe(2);
    const parsed = JSON.parse(res.stdout) as { verdict: string; error?: string };
    expect(parsed.verdict).toBe("ERROR");
    expect(parsed.error).toContain("does not exist");
  });

  it("returns INCOMPLETE and exit code 2 for a directory with zero scannable files", () => {
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-empty-"));
    try {
      const res = spawnSync("node", [CLI_BIN, "check", emptyDir, "--json"], {
        encoding: "utf8",
        timeout: 10000,
      });
      expect(res.status).toBe(2);
      const parsed = JSON.parse(res.stdout) as { verdict: string; filesScanned: number };
      expect(parsed.verdict).toBe("INCOMPLETE");
      expect(parsed.filesScanned).toBe(0);
    } finally {
      fs.rmSync(emptyDir, { recursive: true, force: true });
    }
  });
});
