import { describe, expect, it } from "vitest";
import {
  parsePackageJson,
  parsePyprojectToml,
  parseRequirementsTxt,
} from "../../packages/scanner/src/lockfiles.js";
import {
  ALLOWED_REGISTRY_HOSTS,
  buildRegistryUrl,
  detectTyposquat,
  levenshtein,
  verifyPackage,
} from "../../packages/scanner/src/slopsquat.js";

describe("Scanner Lockfiles & Slopsquatting Invariants", () => {
  it("parses package.json dependencies deterministically", () => {
    const deps = parsePackageJson(
      JSON.stringify({
        dependencies: { hono: "^4.7.0" },
        devDependencies: { vitest: "^3.2.0" },
      }),
    );
    expect(deps).toHaveLength(2);
    expect(deps[0]).toMatchObject({ ecosystem: "npm", name: "hono", specifier: "^4.7.0" });
  });

  it("parses requirements.txt and pyproject.toml", () => {
    const reqs = parseRequirementsTxt("# comment\nRequests>=2.31.0\n-e .\nfastapi==0.115.0\n");
    expect(reqs.map((d) => d.name)).toEqual(["requests", "fastapi"]);

    const pyproj = parsePyprojectToml(
      '[project]\nname = "demo"\ndependencies = ["pydantic>=2.0", "numpy"]\n',
    );
    expect(pyproj.map((d) => d.name)).toEqual(["pydantic", "numpy"]);
  });

  it("detects typosquatting via Levenshtein distance", () => {
    expect(levenshtein("reqeusts", "requests")).toBe(2);
    expect(detectTyposquat("pypi", "reqeusts")).toEqual({ target: "requests", distance: 2 });
    expect(detectTyposquat("npm", "react")).toBeNull();
  });

  it("enforces hardcoded npm/PyPI registry domain allowlist", () => {
    expect(ALLOWED_REGISTRY_HOSTS.has("registry.npmjs.org")).toBe(true);
    expect(ALLOWED_REGISTRY_HOSTS.has("pypi.org")).toBe(true);
    expect(new URL(buildRegistryUrl("npm", "hono")).hostname).toBe("registry.npmjs.org");
    expect(new URL(buildRegistryUrl("pypi", "requests")).hostname).toBe("pypi.org");
  });

  it("flags nonexistent packages as CRITICAL slopsquat risk", async () => {
    const fakeFetch: typeof fetch = async () => new Response("Not Found", { status: 404 });
    const verdict = await verifyPackage("npm", "totally-hallucinated-pkg-xyz", fakeFetch);
    expect(verdict.exists).toBe(false);
    expect(verdict.risk).toBe("CRITICAL");
  });
});
