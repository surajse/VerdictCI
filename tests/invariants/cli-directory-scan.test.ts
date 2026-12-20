import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const CLI_BIN = path.resolve(process.cwd(), "packages/cli/dist/index.js");

describe("CLI Recursive Directory Scan E2E Invariants", () => {
  it("scans nested directories, honors .gitignore/node_modules, and exits 1 on CRITICAL findings", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-e2e-"));
    try {
      fs.writeFileSync(path.join(tmpDir, ".gitignore"), "ignored.ts\n", "utf8");
      const nestedDir = path.join(tmpDir, "packages/app/src");
      fs.mkdirSync(nestedDir, { recursive: true });
      fs.writeFileSync(
        path.join(nestedDir, "secret.ts"),
        'export const token = "sk_live_FAKE_NESTED_SECRET_987654";\n',
        "utf8",
      );
      fs.writeFileSync(
        path.join(tmpDir, "ignored.ts"),
        'export const ignored = "sk_live_SHOULD_BE_IGNORED_123456";\n',
        "utf8",
      );
      fs.mkdirSync(path.join(tmpDir, "node_modules"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, "node_modules/skip.ts"),
        'export const skip = "sk_live_SHOULD_BE_SKIPPED_123456";\n',
        "utf8",
      );

      const res = spawnSync("node", [CLI_BIN, "check", tmpDir, "--json"], {
        encoding: "utf8",
        timeout: 10000,
      });

      expect(res.status).toBe(1);
      const parsed = JSON.parse(res.stdout) as {
        verdict: string;
        criticalCount: number;
        findings: Array<{ filePath: string; ruleId: string }>;
      };
      expect(parsed.verdict).toBe("BLOCK");
      expect(parsed.criticalCount).toBeGreaterThanOrEqual(1);
      expect(parsed.findings.some((f) => f.filePath.includes("packages/app/src/secret.ts"))).toBe(
        true,
      );
      expect(parsed.findings.some((f) => f.filePath.includes("ignored.ts"))).toBe(false);
      expect(parsed.findings.some((f) => f.filePath.includes("node_modules"))).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
