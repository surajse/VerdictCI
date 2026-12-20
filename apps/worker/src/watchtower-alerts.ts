export type AlertSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface WatchtowerAdvisory {
  id: string;
  purl: string;
  severity: AlertSeverity;
  summary: string;
  detectedAt: string;
  exploitedInWild?: boolean;
}

export interface WatchtowerAlertPayload {
  title: string;
  severity: AlertSeverity;
  advisoryId: string;
  purl: string;
  summary: string;
  detectedAt: string;
  reportingDeadlineIso: string;
  notice: string;
}

const SEVERITY_RANK: Record<AlertSeverity, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4,
};

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function filterActionableAdvisories(
  advisories: WatchtowerAdvisory[],
  minSeverity: AlertSeverity = "HIGH",
): WatchtowerAdvisory[] {
  const threshold = SEVERITY_RANK[minSeverity];
  return advisories.filter((adv) => {
    if (adv.exploitedInWild) return true;
    return SEVERITY_RANK[adv.severity] >= threshold;
  });
}

export function formatEnisaEarlyWarningAlert(
  advisory: WatchtowerAdvisory,
): WatchtowerAlertPayload | null {
  const detectedMs = Date.parse(advisory.detectedAt);
  if (Number.isNaN(detectedMs)) {
    return null;
  }

  const deadlineIso = new Date(detectedMs + TWENTY_FOUR_HOURS_MS).toISOString();
  return {
    title: `[VerdictCI Watchtower] ${advisory.severity} ${advisory.id} affecting ${advisory.purl}`,
    severity: advisory.severity,
    advisoryId: advisory.id,
    purl: advisory.purl,
    summary: advisory.summary.trim(),
    detectedAt: new Date(detectedMs).toISOString(),
    reportingDeadlineIso: deadlineIso,
    notice:
      "Draft early-warning payload for operator review. Not a legal compliance certification.",
  };
}
