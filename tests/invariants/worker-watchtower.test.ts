import { describe, expect, it } from "vitest";
import { buildEnisaAlert, matchKevAdvisories } from "../../apps/worker/src/watchtower.js";

describe("EU CRA Watchtower Worker Invariants", () => {
  it("matches actively exploited KEV advisories by purl and builds 24h ENISA alerts", () => {
    const matches = matchKevAdvisories(
      [
        { organizationId: "org_acme", repositoryId: "repo_1", purl: "pkg:npm/next@15.0.0" },
        { organizationId: "org_acme", repositoryId: "repo_2", purl: "pkg:npm/zod@3.24.0" },
      ],
      [
        {
          cveId: "CVE-2026-0001",
          purl: "pkg:npm/next@15.0.0",
          summary: "Critical actively exploited advisory",
          exploitedInWild: true,
        },
        {
          cveId: "CVE-2026-0002",
          purl: "pkg:npm/zod@3.24.0",
          summary: "Non-KEV informational advisory",
          exploitedInWild: false,
        },
      ],
    );

    expect(matches).toHaveLength(1);
    const [first] = matches;
    if (!first) throw new Error("expected match");
    const alert = buildEnisaAlert(first);
    expect(alert.standard).toBe("EU_CRA_ARTICLE_14");
    expect(alert.notificationType).toBe("EARLY_WARNING_24H");
    expect(alert.slaHours).toBe(24);
    expect(alert.cveId).toBe("CVE-2026-0001");
  });
});
