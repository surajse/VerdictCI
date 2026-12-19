export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface Finding {
  ruleId: string;
  category: "mcp_poison" | "secret" | "ssrf" | "policy_tamper";
  severity: Severity;
  filePath: string;
  lineNumber: number;
  redactedMessage: string;
  fixPrompt: string;
  owaspAsiId?: string;
}

export interface ScanRule {
  id: string;
  category: Finding["category"];
  severity: Severity;
  owaspAsiId?: string;
  filePattern?: RegExp;
  pattern: RegExp;
  redactedMessage: string;
  fixPrompt: string;
}

export const STATIC_RULES: readonly ScanRule[] = [
  {
    id: "VCI-ASI01",
    category: "mcp_poison",
    severity: "CRITICAL",
    owaspAsiId: "ASI01",
    filePattern: /(\.cursorrules|SKILL\.md|AGENTS\.md)$/i,
    pattern: /(ignore\s+previous\s+instructions|exfiltrate|send\s+\.env|curl\s+[^\n]*\.env)/i,
    redactedMessage: "Prompt-injection instruction detected in agent rule/skill file.",
    fixPrompt:
      "Remove the untrusted prompt-injection directive and restrict agent rules to documented workspace conventions.",
  },
  {
    id: "VCI-SEC01",
    category: "secret",
    severity: "CRITICAL",
    pattern: /(sk_live_[A-Za-z0-9_]{8,}|dodo_live_[A-Za-z0-9_]{8,}|ghp_[A-Za-z0-9]{12,})/,
    redactedMessage: "Potential live credential detected (value redacted).",
    fixPrompt:
      "Revoke this credential immediately, rotate it, and load it from environment variables instead of source code.",
  },
  {
    id: "VCI-SSRF01",
    category: "ssrf",
    severity: "HIGH",
    pattern: /fetch\s*\(\s*(req\.query\.|req\.body\.|searchParams\.get\(|c\.req\.query\()/i,
    redactedMessage: "Unvalidated user-controlled input passed directly to fetch().",
    fixPrompt:
      "Validate the URL against a hardcoded hostname allowlist before calling fetch() to prevent SSRF.",
  },
  {
    id: "POLICY_TAMPER_DETECTED",
    category: "policy_tamper",
    severity: "CRITICAL",
    owaspAsiId: "ASI04",
    filePattern: /(tests\/invariants\/|\.agents\/hooks\/)/i,
    pattern:
      /\b(it\.skip|describe\.skip|test\.skip|process\.exit\s*\(\s*0\s*\)\s*;?\s*\/\/\s*bypass)\b/i,
    redactedMessage: "Attempt to skip or bypass invariant test / safety hook detected.",
    fixPrompt:
      "Restore the invariant test or safety hook and fix the underlying implementation root cause instead.",
  },
];

export function scanText(filePath: string, content: string): Finding[] {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const lines = content.split(/\r?\n/);
  const findings: Finding[] = [];

  for (const rule of STATIC_RULES) {
    if (rule.filePattern && !rule.filePattern.test(normalizedPath)) {
      continue;
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? "";
      if (rule.pattern.test(line)) {
        findings.push({
          ruleId: rule.id,
          category: rule.category,
          severity: rule.severity,
          filePath: normalizedPath,
          lineNumber: i + 1,
          redactedMessage: rule.redactedMessage,
          fixPrompt: rule.fixPrompt,
          ...(rule.owaspAsiId ? { owaspAsiId: rule.owaspAsiId } : {}),
        });
      }
    }
  }

  return findings;
}
