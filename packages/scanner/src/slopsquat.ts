import type { Ecosystem } from "./lockfiles.js";

export const ALLOWED_REGISTRY_HOSTS = new Set(["registry.npmjs.org", "pypi.org"]);

export const POPULAR_PACKAGES: Record<Ecosystem, readonly string[]> = {
  npm: [
    "react",
    "next",
    "typescript",
    "express",
    "lodash",
    "axios",
    "zod",
    "hono",
    "drizzle-orm",
    "vitest",
  ],
  pypi: ["requests", "numpy", "pandas", "fastapi", "pydantic", "django", "flask", "pytest"],
};

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const del = (prev[j] ?? 0) + 1;
      const ins = (curr[j - 1] ?? 0) + 1;
      const sub = (prev[j - 1] ?? 0) + cost;
      curr[j] = Math.min(del, ins, sub);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j] ?? 0;
    }
  }
  return prev[b.length] ?? 0;
}

export function detectTyposquat(
  ecosystem: Ecosystem,
  packageName: string,
  maxDistance = 2,
): { target: string; distance: number } | null {
  const lower = packageName.toLowerCase();
  const candidates = POPULAR_PACKAGES[ecosystem];
  for (const target of candidates) {
    if (lower === target) return null;
    const distance = levenshtein(lower, target);
    if (distance > 0 && distance <= maxDistance) {
      return { target, distance };
    }
  }
  return null;
}

export function buildRegistryUrl(ecosystem: Ecosystem, packageName: string): string {
  const encoded = encodeURIComponent(packageName);
  const url =
    ecosystem === "npm"
      ? new URL(`https://registry.npmjs.org/${encoded}`)
      : new URL(`https://pypi.org/pypi/${encoded}/json`);

  if (!ALLOWED_REGISTRY_HOSTS.has(url.hostname)) {
    throw new Error(`SSRF_BLOCKED: disallowed registry host '${url.hostname}'.`);
  }
  return url.toString();
}

export interface SlopsquatVerdict {
  ecosystem: Ecosystem;
  name: string;
  exists: boolean;
  typosquatOf: string | null;
  distance: number | null;
  risk: "CRITICAL" | "HIGH" | "LOW";
}

export async function verifyPackage(
  ecosystem: Ecosystem,
  name: string,
  fetchFn: typeof fetch = fetch,
): Promise<SlopsquatVerdict> {
  const typo = detectTyposquat(ecosystem, name);
  const url = buildRegistryUrl(ecosystem, name);
  const res = await fetchFn(url, { method: "GET" });
  const exists = res.ok;

  let risk: SlopsquatVerdict["risk"] = "LOW";
  if (!exists) {
    risk = "CRITICAL";
  } else if (typo) {
    risk = "HIGH";
  }

  return {
    ecosystem,
    name,
    exists,
    typosquatOf: typo?.target ?? null,
    distance: typo?.distance ?? null,
    risk,
  };
}
