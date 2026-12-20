import { type ExecutionContext, Hono } from "hono";
import {
  type AuthEnv,
  type AuthHandler,
  type SessionLookup,
  type VerifiedSession,
  getAuthConfigStatus,
  requireSession,
} from "./auth.js";
import {
  type DashboardStore,
  type DbEnvBindings,
  type DbReceiptRecord,
  createDbAdaptersFromEnv,
} from "./db-wiring.js";
import { type ApiKeyLookup, type VerifiedApiKey, requireApiKey } from "./middleware/api-key.js";
import {
  type DodoWebhookEvent,
  parseDodoWebhookEvent,
  verifyDodoWebhookSignature,
} from "./routes/dodo-webhook.js";
import { parseGitHubWebhookEvent, verifyGitHubWebhookSignature } from "./routes/github-webhook.js";
import { type ScanStore, validateIngestScanPayload } from "./routes/scans.js";

export type AppEnv = {
  Bindings: AuthEnv & DbEnvBindings;
  Variables: {
    apiKey: VerifiedApiKey;
    session: VerifiedSession;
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

export type PublicReceiptRecord = DbReceiptRecord;
export type ReceiptLookup = (id: string) => Promise<PublicReceiptRecord | null>;

export function createApp(options?: {
  apiKeyLookup?: ApiKeyLookup;
  scanStore?: ScanStore;
  receiptLookup?: ReceiptLookup;
  dashboardStore?: DashboardStore;
  sessionLookup?: SessionLookup;
  authHandler?: AuthHandler;
  dodoWebhookSecret?: string;
  githubWebhookSecret?: string;
  onDodoWebhook?: (event: DodoWebhookEvent) => Promise<{ duplicate: boolean }>;
}) {
  const app = new Hono<AppEnv>();

  app.post("/api/v1/webhooks/dodo", async (c) => {
    const rawBody = await c.req.text();
    const secret =
      options?.dodoWebhookSecret ??
      (c.env as Record<string, string | undefined> | undefined)?.DODO_WEBHOOK_SECRET ??
      "";
    const sig = c.req.header("webhook-signature") ?? c.req.header("x-dodo-signature");
    const valid = await verifyDodoWebhookSignature(rawBody, sig, secret);
    if (!valid) {
      return c.json({ error: "UNAUTHORIZED", message: "Invalid webhook signature." }, 401);
    }
    const event = parseDodoWebhookEvent(rawBody, c.req.header("webhook-id"));
    if (!event) {
      return c.json({ error: "BAD_REQUEST", message: "Invalid Dodo webhook payload." }, 400);
    }
    const result = options?.onDodoWebhook
      ? await options.onDodoWebhook(event)
      : { duplicate: false };
    return c.json({
      ok: true,
      eventId: event.eventId,
      duplicate: result.duplicate,
      status: event.status,
      pastDueGraceEndsAt: event.pastDueGraceEndsAt,
    });
  });

  app.post("/api/v1/webhooks/github", async (c) => {
    const rawBody = await c.req.text();
    const secret =
      options?.githubWebhookSecret ??
      (c.env as Record<string, string | undefined> | undefined)?.GITHUB_WEBHOOK_SECRET ??
      "";
    const sig = c.req.header("x-hub-signature-256");
    const valid = await verifyGitHubWebhookSignature(rawBody, sig, secret);
    if (!valid) {
      return c.json({ error: "UNAUTHORIZED", message: "Invalid webhook signature." }, 401);
    }
    const event = parseGitHubWebhookEvent(
      c.req.header("x-github-event"),
      c.req.header("x-github-delivery"),
      rawBody,
    );
    if (!event) {
      return c.json({ error: "BAD_REQUEST", message: "Invalid GitHub webhook payload." }, 400);
    }
    return c.json({
      ok: true,
      event: event.event,
      deliveryId: event.deliveryId,
      repositoryFullName: event.repositoryFullName,
    });
  });

  app.all("/api/auth/*", async (c) => {
    if (!options?.authHandler) {
      return c.json(
        { error: "AUTH_NOT_CONFIGURED", message: "Better Auth handler is not configured." },
        503,
      );
    }
    return options.authHandler(c.req.raw);
  });

  app.get("/api/v1/health", (c) => {
    return c.json({
      status: "ok",
      service: "verdictci-api",
      version: "0.1.0",
      auth: getAuthConfigStatus(c.env ?? {}),
    });
  });

  app.get("/api/v1/public/receipts/:id", async (c) => {
    const id = c.req.param("id").trim();
    if (!id || !options?.receiptLookup) {
      return c.json({ error: "NOT_FOUND", message: "Receipt not found." }, 404);
    }
    const receipt = await options.receiptLookup(id);
    if (!receipt || !receipt.isPublicReceipt) {
      return c.json({ error: "NOT_FOUND", message: "Receipt not found." }, 404);
    }
    return c.json({
      id: receipt.id,
      verdict: receipt.verdict,
      readinessScore: receipt.readinessScore,
      rulesVersion: receipt.rulesVersion,
      dsseEnvelopeJson: receipt.dsseEnvelopeJson,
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

  const sessionLookup: SessionLookup = options?.sessionLookup ?? (async () => null);
  app.use("/api/v1/repos", requireSession(sessionLookup));
  app.use("/api/v1/billing", requireSession(sessionLookup));

  app.get("/api/v1/repos", async (c) => {
    const session = c.get("session");
    if (!options?.dashboardStore) {
      return c.json({ error: "NOT_CONFIGURED", message: "Dashboard store not configured." }, 503);
    }
    const items = await options.dashboardStore.listRepositories(session.organizationId);
    return c.json({ organizationId: session.organizationId, items });
  });

  app.get("/api/v1/scans", requireSession(sessionLookup), async (c) => {
    const session = c.get("session");
    if (!options?.dashboardStore) {
      return c.json({ error: "NOT_CONFIGURED", message: "Dashboard store not configured." }, 503);
    }
    const repositoryId = c.req.query("repositoryId")?.trim();
    if (!repositoryId) {
      return c.json({ error: "BAD_REQUEST", message: "repositoryId query param required." }, 400);
    }
    const items = await options.dashboardStore.listScanRunsByRepo(
      session.organizationId,
      repositoryId,
    );
    return c.json({ organizationId: session.organizationId, repositoryId, items });
  });

  app.get("/api/v1/billing", async (c) => {
    const session = c.get("session");
    if (!options?.dashboardStore) {
      return c.json({ error: "NOT_CONFIGURED", message: "Dashboard store not configured." }, 503);
    }
    const subscription = await options.dashboardStore.getSubscription(session.organizationId);
    return c.json({ organizationId: session.organizationId, subscription });
  });

  const lookup: ApiKeyLookup = options?.apiKeyLookup ?? (async () => null);
  app.use("/api/v1/scans", requireApiKey(lookup, "scans:write"));
  app.use("/api/v1/scans/*", requireApiKey(lookup, "scans:write"));

  app.post("/api/v1/scans/ping", (c) => {
    const apiKey = c.get("apiKey");
    return c.json({
      ok: true,
      organizationId: apiKey.organizationId,
    });
  });

  app.post("/api/v1/scans", async (c) => {
    const apiKey = c.get("apiKey");
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ error: "BAD_REQUEST", message: "Invalid JSON body." }, 400);
    }
    const validated = validateIngestScanPayload(rawBody);
    if (!validated) {
      return c.json({ error: "BAD_REQUEST", message: "Invalid scan payload." }, 400);
    }
    const id = `scn_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    // Tenant identity MUST come from verified API key, never from request body.
    const record = {
      id,
      organizationId: apiKey.organizationId,
      ...validated,
    };
    if (!options?.scanStore) {
      return c.json({ error: "NOT_CONFIGURED", message: "Scan store not configured." }, 503);
    }
    const saved = await options.scanStore(record);
    return c.json(
      { id: saved.id, organizationId: record.organizationId, verdict: record.verdict },
      201,
    );
  });

  return app;
}

export const app = createApp();

export function createWorkerApp() {
  return {
    fetch(request: Request, env?: AuthEnv & DbEnvBindings, ctx?: ExecutionContext) {
      const adapters = createDbAdaptersFromEnv(env);
      const boundApp = adapters ? createApp(adapters) : app;
      return boundApp.fetch(request, env, ctx);
    },
  };
}

export default createWorkerApp();
