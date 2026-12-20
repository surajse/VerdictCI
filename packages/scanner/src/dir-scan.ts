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

export interface DirectoryScanResult {
  filesScanned: number;
  findings: Finding[];
  criticalCount: number;
  verdict: ScanVerdict;
  error?: string;
}

export function scanDirectory(targetDir: string): DirectoryScanResult {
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

  try {
    const gitignorePatterns = loadGitignorePatterns(rootDir);

    function walk(currentDir: string) {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        const relPosix = path.relative(rootDir, fullPath).replace(/\\/g, "/");

        if (entry.isDirectory()) {
          if (DEFAULT_SKIP_DIRS.has(entry.name)) continue;
          if (isIgnored(relPosix, entry.name, gitignorePatterns)) continue;
          walk(fullPath);
          continue;
        }

        if (!entry.isFile()) continue;
        if (isIgnored(relPosix, entry.name, gitignorePatterns)) continue;
        if (!isScannableFile(entry.name)) continue;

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

    walk(rootDir);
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
  if (filesScanned === 0) {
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
  };
}
