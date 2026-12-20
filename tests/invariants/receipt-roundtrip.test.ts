import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signReceipt, verifyReceipt } from "../../packages/scanner/src/sbom.js";

describe("Ed25519 Receipt Roundtrip Invariant (P12-T3)", () => {
  it("signs and verifies a receipt payload with an ephemeral Ed25519 keypair", () => {
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    const payload = {
      receiptId: "rcpt_test_001",
      keyId: "vci-2026-01",
      verdict: "PASS_WITH_EVIDENCE",
      commitSha: "cfcdcad",
      criticalCount: 0,
    };

    const envelope = signReceipt(payload, privateKey);
    expect(envelope.algorithm).toBe("ed25519");
    expect(verifyReceipt(envelope, publicKey)).toBe(true);

    // Tampered payload must fail verification
    const tampered = { ...envelope, payload: { ...payload, verdict: "BLOCK" } };
    expect(verifyReceipt(tampered, publicKey)).toBe(false);

    // Wrong public key must fail verification
    const other = generateKeyPairSync("ed25519");
    expect(verifyReceipt(envelope, other.publicKey)).toBe(false);
  });
});
