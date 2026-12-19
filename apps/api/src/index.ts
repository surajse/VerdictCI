import { Hono } from "hono";
import { type AuthEnv, getAuthConfigStatus } from "./auth.js";
import { type ApiKeyLookup, type VerifiedApiKey, requireApiKey } from "./middleware/api-key.js";

export type AppEnv = {
  Bindings: AuthEnv;
  Variables: {
    apiKey: VerifiedApiKey;
  };
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function createApp(options?: { apiKeyLookup?: ApiKeyLookup }) {
  const app = new Hono<AppEnv>();

  app.get("/api/v1/health", (c) => {
    return c.json({
      status: "ok",
      service: "verdictci-api",
      version: "0.1.0",
      auth: getAuthConfigStatus(c.env ?? {}),
    });
  });

  app.get("/api/v1/public/badge/:orgFile", (c) => {
    const raw = c.req.param("orgFile").replace(/\.svg$/i, "");
    const safeOrg = escapeXml(raw.slice(0, 64));
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="20" role="img">',
      `<title>VerdictCI: ${safeOrg}</title>`,
      '<rect width="220" height="20" rx="3" fill="#0f172a"/>',
      `<text x="10" y="14" fill="#f8fafc" font-family="sans-serif" font-size="11">VerdictCI · ${safeOrg}</text>`,
      "</svg>",
    ].join("");
    return c.body(svg, 200, { "Content-Type": "image/svg+xml; charset=utf-8" });
  });

  const lookup: ApiKeyLookup = options?.apiKeyLookup ?? (async () => null);
  app.use("/api/v1/scans/*", requireApiKey(lookup, "scans:write"));

  app.post("/api/v1/scans/ping", (c) => {
    const apiKey = c.get("apiKey");
    return c.json({
      ok: true,
      organizationId: apiKey.organizationId,
    });
  });

  return app;
}

export const app = createApp();
export default app;
