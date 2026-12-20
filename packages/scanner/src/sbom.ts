import { type KeyObject, sign, verify } from "node:crypto";
import type { ParsedDependency } from "./lockfiles.js";

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Deterministic key-sorted JSON serialization.
 * Note: This is a lightweight canonical helper; full RFC 8785 JCS number/Unicode
 * compliance requires validation against official RFC 8785 test vectors.
 */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

export interface CycloneDxComponent {
  type: "library";
  name: string;
  version: string;
  purl: string;
}

export interface CycloneDxSbom {
  bomFormat: "CycloneDX";
  specVersion: "1.6";
  version: 1;
  metadata: {
    properties: Array<{ name: string; value: string }>;
  };
  components: CycloneDxComponent[];
}

export function generateCycloneDxSbom(deps: readonly ParsedDependency[]): CycloneDxSbom {
  const components: CycloneDxComponent[] = deps
    .map((dep) => {
      const cleanVersion = dep.specifier.replace(/^[~^=<>!]+/, "").trim() || "0.0.0";
      const purl = `pkg:${dep.ecosystem}/${encodeURIComponent(dep.name)}@${encodeURIComponent(cleanVersion)}`;
      return {
        type: "library" as const,
        name: dep.name,
        version: cleanVersion,
        purl,
      };
    })
    .sort((a, b) => a.purl.localeCompare(b.purl));

  return {
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    version: 1,
    metadata: {
      properties: [
        { name: "verdictci:inventory_scope", value: "manifest-derived" },
        { name: "verdictci:transitive_complete", value: "false" },
      ],
    },
    components,
  };
}

export interface SignedReceiptEnvelope<T = unknown> {
  payload: T;
  canonicalPayload: string;
  algorithm: "ed25519";
  signatureBase64: string;
}

export function signReceipt<T>(payload: T, privateKey: KeyObject): SignedReceiptEnvelope<T> {
  const canonicalPayload = canonicalJson(payload);
  const signature = sign(null, Buffer.from(canonicalPayload, "utf8"), privateKey);
  return {
    payload,
    canonicalPayload,
    algorithm: "ed25519",
    signatureBase64: signature.toString("base64"),
  };
}

export function verifyReceipt<T>(
  envelope: SignedReceiptEnvelope<T>,
  publicKey: KeyObject,
): boolean {
  if (envelope.algorithm !== "ed25519") return false;
  const recomputed = canonicalJson(envelope.payload);
  if (recomputed !== envelope.canonicalPayload) return false;
  return verify(
    null,
    Buffer.from(recomputed, "utf8"),
    publicKey,
    Buffer.from(envelope.signatureBase64, "base64"),
  );
}
