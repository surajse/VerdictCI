import { afterEach, describe, expect, it } from "vitest";
import { fetchApiJson, getApiBaseUrl } from "../../apps/web/src/lib/api-client.ts";

const originalUrl = process.env.NEXT_PUBLIC_API_URL;

afterEach(() => {
  if (originalUrl === undefined) {
    process.env.NEXT_PUBLIC_API_URL = undefined;
  } else {
    process.env.NEXT_PUBLIC_API_URL = originalUrl;
  }
});

describe("Web API client helper (P15-T4)", () => {
  it("strips trailing slashes and returns null when unconfigured", () => {
    process.env.NEXT_PUBLIC_API_URL = "";
    expect(getApiBaseUrl()).toBeNull();

    process.env.NEXT_PUBLIC_API_URL = "https://api.verdictci.com///";
    expect(getApiBaseUrl()).toBe("https://api.verdictci.com");
  });

  it("returns unconfigured status cleanly when NEXT_PUBLIC_API_URL is unset", async () => {
    process.env.NEXT_PUBLIC_API_URL = "";
    const result = await fetchApiJson("/api/v1/repos");
    expect(result.status).toBe("unconfigured");
    expect(result.data).toBeNull();
  });
});
