import type { MiddlewareHandler } from "hono";

export interface AuthEnv {
  DATABASE_URL?: string;
  BETTER_AUTH_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  BETTER_AUTH_URL?: string;
}

export interface VerifiedSession {
  userId: string;
  organizationId: string;
  email?: string;
}

export type SessionLookup = (request: Request) => Promise<VerifiedSession | null>;
export type AuthHandler = (request: Request) => Promise<Response>;

export function getAuthConfigStatus(env: AuthEnv) {
  return {
    provider: "better-auth",
    databaseConfigured: Boolean(env.DATABASE_URL?.trim()),
    secretConfigured: Boolean(env.BETTER_AUTH_SECRET?.trim()),
    githubOAuthConfigured: Boolean(
      env.GITHUB_CLIENT_ID?.trim() && env.GITHUB_CLIENT_SECRET?.trim(),
    ),
  };
}

export function isAuthFullyConfigured(env: AuthEnv): boolean {
  const status = getAuthConfigStatus(env);
  return status.databaseConfigured && status.secretConfigured && status.githubOAuthConfigured;
}

export function requireSession(lookup: SessionLookup): MiddlewareHandler {
  return async (c, next) => {
    const session = await lookup(c.req.raw);
    if (!session || !session.organizationId.trim()) {
      return c.json({ error: "UNAUTHORIZED", message: "Valid session required." }, 401);
    }
    c.set("session", session);
    await next();
  };
}
