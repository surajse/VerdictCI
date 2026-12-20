const SIGNATURE_PREFIX = "sha256=";
const HEX_SHA256_RE = /^[0-9a-f]{64}$/i;

const textEncoder = new TextEncoder();

export interface GitHubWebhookEvent {
  event: string;
  deliveryId: string | null;
  action: string | null;
  repositoryFullName: string | null;
  installationId: number | null;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function verifyGitHubWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string,
): Promise<boolean> {
  if (!secret || !signatureHeader || !signatureHeader.startsWith(SIGNATURE_PREFIX)) {
    return false;
  }

  const providedHex = signatureHeader.slice(SIGNATURE_PREFIX.length);
  if (!HEX_SHA256_RE.test(providedHex)) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const expectedSig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, textEncoder.encode(rawBody)),
  );
  const providedSig = hexToBytes(providedHex);

  return timingSafeEqualBytes(expectedSig, providedSig);
}

export function parseGitHubWebhookEvent(
  eventHeader: string | undefined,
  deliveryId: string | undefined,
  rawBody: string,
): GitHubWebhookEvent | null {
  if (!eventHeader || !eventHeader.trim()) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  const body = parsed as Record<string, unknown>;
  const repo =
    body.repository && typeof body.repository === "object"
      ? (body.repository as Record<string, unknown>)
      : null;
  const installation =
    body.installation && typeof body.installation === "object"
      ? (body.installation as Record<string, unknown>)
      : null;

  return {
    event: eventHeader.trim(),
    deliveryId: deliveryId?.trim() || null,
    action: typeof body.action === "string" ? body.action : null,
    repositoryFullName: typeof repo?.full_name === "string" ? repo.full_name : null,
    installationId: typeof installation?.id === "number" ? installation.id : null,
  };
}
