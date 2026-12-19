import type { MiddlewareHandler } from "hono";

export const API_KEY_PREFIX = "vci_live_";

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const token = match?.[1]?.trim();
  if (!token || !token.startsWith(API_KEY_PREFIX)) return null;
  return token;
}

export interface VerifiedApiKey {
  organizationId: string;
  scopes: string[];
  keyHash: string;
}

export type ApiKeyLookup = (keyHash: string) => Promise<VerifiedApiKey | null>;

export function requireApiKey(
  lookup: ApiKeyLookup,
  requiredScope?: string,
): MiddlewareHandler<{ Variables: { apiKey: VerifiedApiKey } }> {
  return async (c, next) => {
    const token = extractBearerToken(c.req.header("authorization"));
    if (!token) {
      return c.json({ error: "UNAUTHORIZED", message: "Missing or malformed API key." }, 401);
    }

    const keyHash = await sha256Hex(token);
    const record = await lookup(keyHash);
    if (!record) {
      return c.json({ error: "UNAUTHORIZED", message: "Invalid or revoked API key." }, 401);
    }

    if (requiredScope && !record.scopes.includes(requiredScope)) {
      return c.json({ error: "FORBIDDEN", message: `Missing scope: ${requiredScope}` }, 403);
    }

    c.set("apiKey", record);
    await next();
  };
}
