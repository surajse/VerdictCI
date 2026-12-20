export interface RepoSummary {
  id: string;
  name?: string;
  fullName?: string;
}

export interface ApiFetchResult<T> {
  status: "ok" | "unconfigured" | "unauthorized" | "error";
  data: T | null;
  error?: string;
}

export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

export async function fetchApiJson<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiFetchResult<T>> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return { status: "unconfigured", data: null };
  }

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      cache: "no-store",
      credentials: "include",
    });
    if (res.status === 401) {
      return { status: "unauthorized", data: null, error: "Sign in required." };
    }
    if (!res.ok) {
      return { status: "error", data: null, error: `API returned HTTP ${res.status}.` };
    }
    const data = (await res.json()) as T;
    return { status: "ok", data };
  } catch (err) {
    return {
      status: "error",
      data: null,
      error: err instanceof Error ? err.message : "Network error.",
    };
  }
}

export async function fetchRepositories(): Promise<ApiFetchResult<{ items: RepoSummary[] }>> {
  return fetchApiJson<{ items: RepoSummary[] }>("/api/v1/repos");
}
