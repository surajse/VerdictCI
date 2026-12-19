import { describe, expect, it } from "vitest";
import { createApp } from "../../apps/api/src/index.js";

describe("Public SVG Badge Invariants", () => {
  it("returns valid SVG for an organization badge", async () => {
    const app = createApp();
    const res = await app.request("/api/v1/public/badge/verdictci.svg");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/svg+xml");
    const svg = await res.text();
    expect(svg).toContain("<svg");
    expect(svg).toContain("verdictci");
  });

  it("escapes XML/HTML characters to prevent SVG XSS", async () => {
    const app = createApp();
    const payload = encodeURIComponent('<script>alert("xss")</script>.svg');
    const res = await app.request(`/api/v1/public/badge/${payload}`);
    expect(res.status).toBe(200);
    const svg = await res.text();
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
  });
});
