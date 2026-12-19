import { Hono } from "hono";
import { type AuthEnv, getAuthConfigStatus } from "./auth.js";
import { type ApiKeyLookup, type VerifiedApiKey, requireApiKey } from "./middleware/api-key.js";

export type AppEnv = {
  Bindings: AuthEnv;
  Variables: {
    apiKey: VerifiedApiKey;
  };
};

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
