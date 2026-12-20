import { createPublicKey } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  type CycloneDxSbom,
  type Finding,
  type ScanVerdict,
  type SignedReceiptEnvelope,
  generateCycloneDxSbom,
  parsePackageJson,
  parsePyprojectToml,
  parseRequirementsTxt,
  scanDirectory,
  scanText,
  verifyReceipt,
} from "@verdictci/scanner";

export interface CheckResult {
  verdict: ScanVerdict;
  findings: Finding[];
  criticalCount: number;
  filesScanned?: number;
  error?: string;
}

export function runCheck(files: Array<{ filePath: string; content: string }>): CheckResult {
  const findings: Finding[] = [];
  for (const file of files) {
    findings.push(...scanText(file.filePath, file.content));
  }
  const criticalCount = findings.filter((f) => f.severity === "CRITICAL").length;
  const highCount = findings.filter((f) => f.severity === "HIGH").length;

  let verdict: ScanVerdict = "PASS_WITH_EVIDENCE";
  if (files.length === 0) {
    verdict = "INCOMPLETE";
  } else if (criticalCount > 0) {
    verdict = "BLOCK";
  } else if (highCount > 0) {
    verdict = "WARN";
  }

  return {
    verdict,
    findings,
    criticalCount,
    filesScanned: files.length,
  };
}

export function runCheckPath(targetPath: string): CheckResult {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    return {
      verdict: "ERROR",
      findings: [],
      criticalCount: 0,
      filesScanned: 0,
      error: `Scan target does not exist: ${targetPath}`,
    };
  }
  try {
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) {
      return scanDirectory(resolved);
    }
    return runCheck([{ filePath: targetPath, content: fs.readFileSync(resolved, "utf8") }]);
  } catch (err) {
    return {
      verdict: "ERROR",
      findings: [],
      criticalCount: 0,
      filesScanned: 0,
      error: err instanceof Error ? err.message : "Failed to read scan target.",
    };
  }
}

export function runSbom(targetDir: string): CycloneDxSbom {
  const deps = [];
  const pkgPath = path.join(targetDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    deps.push(...parsePackageJson(fs.readFileSync(pkgPath, "utf8"), "package.json"));
  }
  const reqPath = path.join(targetDir, "requirements.txt");
  if (fs.existsSync(reqPath)) {
    deps.push(...parseRequirementsTxt(fs.readFileSync(reqPath, "utf8"), "requirements.txt"));
  }
  const pyprojPath = path.join(targetDir, "pyproject.toml");
  if (fs.existsSync(pyprojPath)) {
    deps.push(...parsePyprojectToml(fs.readFileSync(pyprojPath, "utf8"), "pyproject.toml"));
  }
  return generateCycloneDxSbom(deps);
}

export function runVerify(envelope: SignedReceiptEnvelope, publicKeyPem: string): boolean {
  const key = createPublicKey(publicKeyPem);
  return verifyReceipt(envelope, key);
}
