import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Web Dashboard Design Token Invariants", () => {
  it("preserves apps/web/src/app/globals.css and next.config.ts security defaults", () => {
    const cssPath = path.resolve(process.cwd(), "apps/web/src/app/globals.css");
    const nextConfigPath = path.resolve(process.cwd(), "apps/web/next.config.ts");

    expect(fs.existsSync(cssPath)).toBe(true);
    expect(fs.existsSync(nextConfigPath)).toBe(true);

    const nextConfig = fs.readFileSync(nextConfigPath, "utf8");
    expect(nextConfig).toContain("poweredByHeader: false");
    expect(nextConfig).toContain("reactStrictMode: true");
  });
});
