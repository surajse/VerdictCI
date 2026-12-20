import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scanDirectory } from "../../packages/scanner/src/dir-scan.js";

describe("Scanner Resource Bounds Invariants (P1-T1)", () => {
  it("returns INCOMPLETE when maxFiles limit is exceeded", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-maxfiles-"));
    try {
      fs.writeFileSync(path.join(dir, "a.ts"), "export const a = 1;\n", "utf8");
      fs.writeFileSync(path.join(dir, "b.ts"), "export const b = 2;\n", "utf8");
      const res = scanDirectory(dir, { maxFiles: 1 });
      expect(res.verdict).toBe("INCOMPLETE");
      expect(res.truncated).toBe(true);
      expect(res.error).toContain("maxFiles");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("returns INCOMPLETE when a file exceeds maxFileBytes", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-maxbytes-"));
    try {
      fs.writeFileSync(path.join(dir, "big.ts"), "x".repeat(200), "utf8");
      const res = scanDirectory(dir, { maxFileBytes: 50 });
      expect(res.verdict).toBe("INCOMPLETE");
      expect(res.truncated).toBe(true);
      expect(res.error).toContain("oversized");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
