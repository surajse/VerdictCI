import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Marketing Site SEO/GEO Invariants", () => {
  it("includes llms.txt, llms-full.txt, and launch blog post", () => {
    const root = process.cwd();
    const llms = path.join(root, "apps/site/public/llms.txt");
    const llmsFull = path.join(root, "apps/site/public/llms-full.txt");
    const blog = path.join(
      root,
      "apps/site/src/content/blog/stop-ai-coding-agent-slopsquatting-eu-cra-2026.mdx",
    );

    expect(fs.existsSync(llms)).toBe(true);
    expect(fs.existsSync(llmsFull)).toBe(true);
    expect(fs.existsSync(blog)).toBe(true);
    expect(fs.readFileSync(llms, "utf8")).toContain("VerdictCI");
    expect(fs.readFileSync(llmsFull, "utf8")).toContain("CycloneDX 1.6");
  });
});
