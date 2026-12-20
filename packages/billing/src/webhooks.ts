import { createHmac, timingSafeEqual } from "node:crypto";

export const PAST_DUE_GRACE_DAYS = 7;

export function signDodoPayload(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

export function verifyDodoSignature(
  rawBody: string,
  signatureHex: string,
  secret: string,
): boolean {
  if (!secret || !signatureHex) return false;
  const expected = signDodoPayload(rawBody, secret);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureHex.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function computePastDueGraceEnd(startedAt: Date): Date {
  return new Date(startedAt.getTime() + PAST_DUE_GRACE_DAYS * 24 * 60 * 60 * 1000);
}

export function isWithinGracePeriod(graceEnd: Date, now: Date = new Date()): boolean {
  return now.getTime() <= graceEnd.getTime();
}
