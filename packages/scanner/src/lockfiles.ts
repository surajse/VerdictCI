export type Ecosystem = "npm" | "pypi";

export interface ParsedDependency {
  ecosystem: Ecosystem;
  name: string;
  specifier: string;
  source: string;
}

export function parsePackageJson(content: string, source = "package.json"): ParsedDependency[] {
  const pkg = JSON.parse(content) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    optionalDependencies?: Record<string, string>;
  };

  const results: ParsedDependency[] = [];
  const sections = [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies];
  for (const section of sections) {
    if (!section) continue;
    for (const [name, specifier] of Object.entries(section)) {
      results.push({ ecosystem: "npm", name: name.trim(), specifier: String(specifier), source });
    }
  }
  return results;
}

export function parseRequirementsTxt(
  content: string,
  source = "requirements.txt",
): ParsedDependency[] {
  const results: ParsedDependency[] = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.split("#")[0]?.trim() ?? "";
    if (!line || line.startsWith("-")) continue;
    const match = /^([A-Za-z0-9._-]+)\s*([=<>!~]=?.*)?$/.exec(line);
    if (!match?.[1]) continue;
    results.push({
      ecosystem: "pypi",
      name: match[1].toLowerCase(),
      specifier: (match[2] ?? "").trim(),
      source,
    });
  }
  return results;
}

export function parsePyprojectToml(content: string, source = "pyproject.toml"): ParsedDependency[] {
  const results: ParsedDependency[] = [];
  const depsMatch = /dependencies\s*=\s*\[([\s\S]*?)\]/m.exec(content);
  if (!depsMatch?.[1]) return results;

  for (const quoted of depsMatch[1].matchAll(/["']([^"']+)["']/g)) {
    const entry = quoted[1]?.trim() ?? "";
    const match = /^([A-Za-z0-9._-]+)\s*(.*)$/.exec(entry);
    if (!match?.[1]) continue;
    results.push({
      ecosystem: "pypi",
      name: match[1].toLowerCase(),
      specifier: (match[2] ?? "").trim(),
      source,
    });
  }
  return results;
}
