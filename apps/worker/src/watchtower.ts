export interface KevAdvisory {
  cveId: string;
  purl: string;
  summary: string;
  exploitedInWild: boolean;
}

export interface WatchtowerMatch {
  organizationId: string;
  repositoryId: string;
  purl: string;
  cveId: string;
  slaHours: 24;
  summary: string;
}

export function matchKevAdvisories(
  components: ReadonlyArray<{ organizationId: string; repositoryId: string; purl: string }>,
  advisories: ReadonlyArray<KevAdvisory>,
): WatchtowerMatch[] {
  const byPurl = new Map<string, KevAdvisory[]>();
  for (const adv of advisories) {
    if (!adv.exploitedInWild) continue;
    const list = byPurl.get(adv.purl) ?? [];
    list.push(adv);
    byPurl.set(adv.purl, list);
  }

  const matches: WatchtowerMatch[] = [];
  for (const comp of components) {
    const hits = byPurl.get(comp.purl);
    if (!hits) continue;
    for (const adv of hits) {
      matches.push({
        organizationId: comp.organizationId,
        repositoryId: comp.repositoryId,
        purl: comp.purl,
        cveId: adv.cveId,
        slaHours: 24,
        summary: adv.summary,
      });
    }
  }
  return matches;
}

export function buildEnisaAlert(match: WatchtowerMatch) {
  return {
    standard: "EU_CRA_ARTICLE_14",
    notificationType: "EARLY_WARNING_24H",
    organizationId: match.organizationId,
    repositoryId: match.repositoryId,
    cveId: match.cveId,
    purl: match.purl,
    slaHours: match.slaHours,
    summary: match.summary,
  };
}
