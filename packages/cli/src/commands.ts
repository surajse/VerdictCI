import { createPublicKey } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  type CycloneDxSbom,
  type Finding,
  type SignedReceiptEnvelope,
  generateCycloneDxSbom,
  parsePackageJson,
  parsePyprojectToml,
  parseRequirementsTxt,
  scanText,
  verifyReceipt,
} from "@verdictci/scanner";

export interface CheckResult {
  verdict: "PASS_WITH_EVIDENCE" | "BLOCK";
  findings: Finding[];
  criticalCount: number;
}

export function runCheck(files: Array<{ filePath: string; content: string }>): CheckResult {
  const findings: Finding[] = [];
  for (const file of files) {
    findings.push(...scanText(file.filePath, file.content));
  }
  const criticalCount = findings.filter((f) => f.severity === "CRITICAL").length;
  return {
    verdict: criticalCount > 0 ? "BLOCK" : "PASS_WITH_EVIDENCE",
    findings,
    criticalCount,
  };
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
