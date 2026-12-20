import { describe, expect, it } from "vitest";

const PLACEHOLDER_PATTERNS = [/dodo_test_replace_me/i, /REPLACE_WITH_/i, /changeme/i];

function validateProductionEnv(env: Record<string, string | undefined>, required: string[]) {
  const errors: string[] = [];
  for (const key of required) {
    const val = env[key]?.trim() ?? "";
    if (!val) {
      errors.push(`Missing required env var: ${key}`);
      continue;
    }
    if (PLACEHOLDER_PATTERNS.some((re) => re.test(val))) {
      errors.push(`Placeholder value detected for env var: ${key}`);
    }
  }
  return errors;
}

describe("Production Smoke & Env Completeness Invariants (P12-T5)", () => {
  it("rejects missing and placeholder values in production mode", () => {
    const errors = validateProductionEnv(
      {
        DATABASE_URL: "postgres://user:pass@ep-demo.neon.tech/db",
        DODO_API_KEY: "dodo_test_replace_me",
        HYPERDRIVE_ID: "REPLACE_WITH_HYPERDRIVE_ID",
        BETTER_AUTH_SECRET: "",
      },
      ["DATABASE_URL", "DODO_API_KEY", "HYPERDRIVE_ID", "BETTER_AUTH_SECRET"],
    );
    expect(errors).toHaveLength(3);
  });

  it("passes when all required env vars are real non-placeholder values", () => {
    const errors = validateProductionEnv(
      {
        DATABASE_URL: "postgres://user:pass@ep-prod.neon.tech/db",
        DODO_API_KEY: "dodo_configured_value_123",
      },
      ["DATABASE_URL", "DODO_API_KEY"],
    );
    expect(errors).toEqual([]);
  });
});
