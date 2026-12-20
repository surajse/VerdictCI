const textEncoder = new TextEncoder();

export interface DodoWebhookEvent {
  eventId: string;
  type: string;
  organizationId: string | null;
  status: string | null;
  pastDueGraceEndsAt: string | null;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]{64}$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function verifyDodoWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string,
): Promise<boolean> {
  if (!secret || !signatureHeader) return false;
  const providedSig = hexToBytes(signatureHeader.trim());
  if (!providedSig) return false;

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
  return timingSafeEqualBytes(expectedSig, providedSig);
}

export function parseDodoWebhookEvent(
  rawBody: string,
  eventIdHeader?: string,
  nowMs = Date.now(),
): DodoWebhookEvent | null {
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
  const eventId =
    (typeof eventIdHeader === "string" && eventIdHeader.trim()) ||
    (typeof body.id === "string" && body.id.trim()) ||
    "";
  const type = typeof body.type === "string" ? body.type.trim() : "";
  if (!eventId || !type) return null;

  const data =
    body.data && typeof body.data === "object" ? (body.data as Record<string, unknown>) : null;
  const metadata =
    data?.metadata && typeof data.metadata === "object"
      ? (data.metadata as Record<string, unknown>)
      : null;

  const status =
    type === "subscription.past_due"
      ? "past_due"
      : type === "subscription.active"
        ? "active"
        : type === "subscription.cancelled"
          ? "cancelled"
          : typeof data?.status === "string"
            ? data.status
            : null;

  const pastDueGraceEndsAt =
    status === "past_due" ? new Date(nowMs + SEVEN_DAYS_MS).toISOString() : null;

  return {
    eventId,
    type,
    organizationId: typeof metadata?.organizationId === "string" ? metadata.organizationId : null,
    status,
    pastDueGraceEndsAt,
  };
}
