import { describe, expect, it } from "vitest";
import {
  type WatchtowerAdvisory,
  filterActionableAdvisories,
  formatEnisaEarlyWarningAlert,
} from "../../apps/worker/src/watchtower-alerts.ts";

const SAMPLE_ADVISORIES: WatchtowerAdvisory[] = [
  {
    id: "CVE-2026-0001",
    purl: "pkg:npm/example@1.0.0",
    severity: "CRITICAL",
    summary: "Remote code execution in parser",
    detectedAt: "2026-12-20T08:00:00.000Z",
    exploitedInWild: true,
  },
  {
    id: "CVE-2026-0002",
    purl: "pkg:npm/helper@2.0.0",
    severity: "HIGH",
    summary: "SSRF in URL loader",
    detectedAt: "2026-12-20T08:00:00.000Z",
  },
  {
    id: "CVE-2026-0003",
    purl: "pkg:npm/tiny@0.1.0",
    severity: "LOW",
    summary: "Minor regex warning",
    detectedAt: "2026-12-20T08:00:00.000Z",
  },
  {
    id: "CVE-2026-0004",
    purl: "pkg:pypi/wild@0.2.0",
    severity: "MEDIUM",
    summary: "Actively exploited medium flaw",
    detectedAt: "2026-12-20T08:00:00.000Z",
    exploitedInWild: true,
  },
];

describe("Watchtower ENISA 24h alert formatter (P13-T4)", () => {
  it("filters advisories by severity threshold while keeping exploited-in-wild alerts", () => {
    const filtered = filterActionableAdvisories(SAMPLE_ADVISORIES, "HIGH");
    expect(filtered.map((a) => a.id)).toEqual(["CVE-2026-0001", "CVE-2026-0002", "CVE-2026-0004"]);
  });

  it("computes the 24-hour reporting deadline and includes a non-certification notice", () => {
    const first = SAMPLE_ADVISORIES[0];
    expect(first).toBeDefined();
    if (!first) return;
    const alert = formatEnisaEarlyWarningAlert(first);
    expect(alert).not.toBeNull();
    expect(alert?.reportingDeadlineIso).toBe("2026-12-21T08:00:00.000Z");
    expect(alert?.title).toContain("CVE-2026-0001");
    expect(alert?.notice).toContain("Not a legal compliance certification");
  });

  it("fails closed (returns null) on invalid detectedAt timestamps", () => {
    const invalid: WatchtowerAdvisory = {
      id: "CVE-2026-9999",
      purl: "pkg:npm/bad@0.0.1",
      severity: "CRITICAL",
      summary: "Bad timestamp",
      detectedAt: "not-a-date",
    };
    expect(formatEnisaEarlyWarningAlert(invalid)).toBeNull();
  });
});
