import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Reusable GitHub Action Invariants", () => {
  it("defines action.yml with sticky-comment PR marker and composite runs", () => {
    const actionPath = path.resolve(process.cwd(), "action.yml");
    expect(fs.existsSync(actionPath)).toBe(true);
    const content = fs.readFileSync(actionPath, "utf8");
    expect(content).toContain("<!-- verdictci-sticky-report -->");
    expect(content).toContain('using: "composite"');
    expect(content).toContain("AI_AGENT: github-action");
    expect(content).not.toMatch(/sk_live_|dodo_live_|ghp_/);
  });
});
