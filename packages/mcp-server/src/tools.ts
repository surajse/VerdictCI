import {
  ALLOWED_REGISTRY_HOSTS,
  type CycloneDxSbom,
  type Ecosystem,
  type Finding,
  type ParsedDependency,
  type SlopsquatVerdict,
  generateCycloneDxSbom,
  scanText,
  verifyPackage,
} from "@verdictci/scanner";

export interface McpToolDescriptor {
  name: "verify_package" | "scan_diff" | "generate_sbom";
  description: string;
}

export const MCP_TOOLS: readonly McpToolDescriptor[] = [
  {
    name: "verify_package",
    description:
      "Verify an npm or PyPI package against the hardcoded registry allowlist and Levenshtein typosquatting detector.",
  },
  {
    name: "scan_diff",
    description:
      "Run deterministic OWASP Agentic Top 10, secret, SSRF, and policy-tamper rules on changed file text.",
  },
  {
    name: "generate_sbom",
    description: "Generate a deterministic CycloneDX 1.6 SBOM/AIBOM with purl values.",
  },
];

export async function handleVerifyPackage(
  input: { ecosystem: Ecosystem; name: string },
  fetchFn: typeof fetch = fetch,
): Promise<SlopsquatVerdict> {
  if (ALLOWED_REGISTRY_HOSTS.size === 0) {
    throw new Error("SSRF_BLOCKED: empty registry allowlist.");
  }
  return verifyPackage(input.ecosystem, input.name, fetchFn);
}

export function handleScanDiff(input: { filePath: string; content: string }): {
  verdict: "PASS_WITH_EVIDENCE" | "BLOCK";
  findings: Finding[];
} {
  const findings = scanText(input.filePath, input.content);
  const hasCritical = findings.some((f) => f.severity === "CRITICAL");
  return {
    verdict: hasCritical ? "BLOCK" : "PASS_WITH_EVIDENCE",
    findings,
  };
}

export function handleGenerateSbom(input: { dependencies: ParsedDependency[] }): CycloneDxSbom {
  return generateCycloneDxSbom(input.dependencies);
}
