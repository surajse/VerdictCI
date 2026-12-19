import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  canonicalJson,
  generateCycloneDxSbom,
  signReceipt,
  verifyReceipt,
} from "../../packages/scanner/src/sbom.js";

describe("CycloneDX 1.6 SBOM & Ed25519 Receipt Invariants", () => {
  it("serializes JSON deterministically regardless of key order", () => {
    const a = canonicalJson({ z: 1, a: { d: 2, b: 3 } });
    const b = canonicalJson({ a: { b: 3, d: 2 }, z: 1 });
    expect(a).toBe(b);
    expect(a).toBe('{"a":{"b":3,"d":2},"z":1}');
  });

  it("generates a sorted CycloneDX 1.6 SBOM with purl values", () => {
    const sbom = generateCycloneDxSbom([
      { ecosystem: "npm", name: "zod", specifier: "^3.24.0", source: "package.json" },
      { ecosystem: "pypi", name: "fastapi", specifier: "==0.115.0", source: "requirements.txt" },
    ]);
    expect(sbom.bomFormat).toBe("CycloneDX");
    expect(sbom.specVersion).toBe("1.6");
    expect(sbom.components.map((c) => c.purl)).toEqual([
      "pkg:npm/zod@3.24.0",
      "pkg:pypi/fastapi@0.115.0",
    ]);
  });

  it("signs and verifies receipts with Ed25519 and rejects tampering", () => {
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    const envelope = signReceipt({ scanId: "scn_1", score: 98 }, privateKey);
    expect(verifyReceipt(envelope, publicKey)).toBe(true);

    const tampered = { ...envelope, payload: { scanId: "scn_1", score: 100 } };
    expect(verifyReceipt(tampered, publicKey)).toBe(false);
  });
});
