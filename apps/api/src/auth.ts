export interface AuthEnv {
  DATABASE_URL?: string;
  BETTER_AUTH_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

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
