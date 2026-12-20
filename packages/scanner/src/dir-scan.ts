import fs from "node:fs";
import path from "node:path";
import { parsePackageJson, parsePyprojectToml, parseRequirementsTxt } from "./lockfiles.js";
import { type Finding, scanText } from "./rules.js";
import { detectTyposquat } from "./slopsquat.js";

export type ScanVerdict = "PASS" | "PASS_WITH_EVIDENCE" | "WARN" | "BLOCK" | "ERROR" | "INCOMPLETE";

const DEFAULT_SKIP_DIRS = new Set([".git", "node_modules", "dist", ".next", ".turbo", "coverage"]);

const SCANNABLE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".txt",
  ".toml",
  ".yml",
  ".yaml",
]);

function loadGitignorePatterns(rootDir: string): string[] {
  const ignorePath = path.join(rootDir, ".gitignore");
  if (!fs.existsSync(ignorePath)) return [];
  return fs
    .readFileSync(ignorePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#") && !line.startsWith("!"))
    .map((line) => line.replace(/^\//, "").replace(/\/$/, ""));
}

function isIgnored(relPosix: string, name: string, patterns: readonly string[]): boolean {
  for (const pat of patterns) {
    if (pat === name || pat === relPosix || relPosix.startsWith(`${pat}/`)) {
      return true;
    }
    if (pat.startsWith("*.") && name.endsWith(pat.slice(1))) {
      return true;
    }
  }
  return false;
}

function isScannableFile(fileName: string): boolean {
  if (fileName === ".cursorrules") return true;
  return SCANNABLE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

export interface ScanOptions {
  maxFiles?: number;
  maxFileBytes?: number;
  maxDepth?: number;
}

export const DEFAULT_SCAN_OPTIONS: Required<ScanOptions> = {
  maxFiles: 2000,
  maxFileBytes: 1024 * 1024, // 1 MiB
  maxDepth: 20,
};

export interface DirectoryScanResult {
  filesScanned: number;
  findings: Finding[];
  criticalCount: number;
  verdict: ScanVerdict;
  error?: string;
  truncated?: boolean;
}

export function scanDirectory(targetDir: string, options: ScanOptions = {}): DirectoryScanResult {
  const limits: Required<ScanOptions> = {
    maxFiles: options.maxFiles ?? DEFAULT_SCAN_OPTIONS.maxFiles,
    maxFileBytes: options.maxFileBytes ?? DEFAULT_SCAN_OPTIONS.maxFileBytes,
    maxDepth: options.maxDepth ?? DEFAULT_SCAN_OPTIONS.maxDepth,
  };
  const rootDir = path.resolve(targetDir);
  if (!fs.existsSync(rootDir)) {
    return {
      filesScanned: 0,
      findings: [],
      criticalCount: 0,
      verdict: "ERROR",
      error: `Target directory does not exist: ${targetDir}`,
    };
  }

  const findings: Finding[] = [];
  let filesScanned = 0;
  let truncatedReason: string | undefined;

  try {
    const gitignorePatterns = loadGitignorePatterns(rootDir);

    function walk(currentDir: string, depth: number) {
      if (truncatedReason) return;
      if (depth > limits.maxDepth) {
        truncatedReason = `Exceeded maxDepth (${limits.maxDepth}).`;
        return;
      }
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        if (truncatedReason) return;
        if (entry.isSymbolicLink()) continue;
        const fullPath = path.join(currentDir, entry.name);
        const relPosix = path.relative(rootDir, fullPath).replace(/\\/g, "/");

        if (entry.isDirectory()) {
          if (DEFAULT_SKIP_DIRS.has(entry.name)) continue;
          if (isIgnored(relPosix, entry.name, gitignorePatterns)) continue;
          walk(fullPath, depth + 1);
          continue;
        }

        if (!entry.isFile()) continue;
        if (isIgnored(relPosix, entry.name, gitignorePatterns)) continue;
        if (!isScannableFile(entry.name)) continue;

        if (filesScanned >= limits.maxFiles) {
          truncatedReason = `Exceeded maxFiles (${limits.maxFiles}).`;
          return;
        }

        const stat = fs.statSync(fullPath);
        if (stat.size > limits.maxFileBytes) {
          truncatedReason = `Skipped oversized file '${relPosix}' (${stat.size} > ${limits.maxFileBytes} bytes).`;
          continue;
        }

        const content = fs.readFileSync(fullPath, "utf8");
        filesScanned += 1;
        findings.push(...scanText(relPosix, content));

        try {
          const deps =
            entry.name === "package.json"
              ? parsePackageJson(content, relPosix)
              : entry.name === "requirements.txt"
                ? parseRequirementsTxt(content, relPosix)
                : entry.name === "pyproject.toml"
                  ? parsePyprojectToml(content, relPosix)
                  : [];

          for (const dep of deps) {
            const typo = detectTyposquat(dep.ecosystem, dep.name);
            if (typo) {
              findings.push({
                ruleId: "VCI-DEP-TYPO",
                category: "mcp_poison",
                severity: "HIGH",
                filePath: relPosix,
                lineNumber: 1,
                redactedMessage: `Potential typosquat package '${dep.name}' (distance ${typo.distance} from '${typo.target}').`,
                fixPrompt: `Verify whether '${dep.name}' is intentional; consider replacing with '${typo.target}'.`,
              });
            }
          }
        } catch {
          // Ignore malformed JSON/TOML manifest during dependency pass
        }
      }
    }

    walk(rootDir, 0);
  } catch (err) {
    return {
      filesScanned,
      findings,
      criticalCount: findings.filter((f) => f.severity === "CRITICAL").length,
      verdict: "ERROR",
      error: err instanceof Error ? err.message : "Failed to scan directory.",
    };
  }

  const criticalCount = findings.filter((f) => f.severity === "CRITICAL").length;
  const highCount = findings.filter((f) => f.severity === "HIGH").length;

  let verdict: ScanVerdict = "PASS";
  if (filesScanned === 0 || truncatedReason) {
    verdict = "INCOMPLETE";
  } else if (criticalCount > 0) {
    verdict = "BLOCK";
  } else if (highCount > 0) {
    verdict = "WARN";
  }

  return {
    filesScanned,
    findings,
    criticalCount,
    verdict,
    ...(truncatedReason ? { truncated: true, error: truncatedReason } : {}),
  };
}
