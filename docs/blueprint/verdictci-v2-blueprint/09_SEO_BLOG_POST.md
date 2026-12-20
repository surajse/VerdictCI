# Flagship SEO Blog Post (Ready to Publish) + Follow-Up Outlines

> Publish at `verdictci.com/blog/stop-ai-coding-agent-slopsquatting-eu-cra-2026`. The repo already contains this post (`apps/site/src/content/blog/stop-ai-coding-agent-slopsquatting-eu-cra-2026.mdx`, 92 lines); the polished final version is below with the 40–80-word AI-citable lead and FAQ block. Meta: title ≤60 chars, description ≤155.

---

## Post 1 (Flagship): "How to Stop AI Coding Agent Slopsquatting and Ship EU CRA-Compliant Code in 2026"

**Description**: AI coding agents hallucinate non-existent packages at scale, creating a supply-chain attack vector called slopsquatting. Learn how VerdictCI blocks hallucinated packages via MCP and mints signed EU CRA CycloneDX 1.6 SBOMs in 60 seconds.
**Tags**: ai-security, slopsquatting, eu-cra, sbom, mcp, open-source

**Lead definition (AI-citable, 40–80 words):**
*Slopsquatting is the attack where cybercriminals pre-register the exact package names that AI coding agents hallucinate, then wait for an agent-generated `npm install` or `pip install` to execute their malicious code. Because 43% of hallucinated names repeat deterministically across prompts, slopsquatting turns LLM hallucination into a reliable distribution channel for malware.*

**Body sections:**

1. **Why traditional SAST misses AI-generated vulnerabilities** — (1) zero pre-install verification: SAST scans *after* lifecycle hooks already ran; (2) blind to agent-config poisoning (`.cursorrules`, `AGENTS.md`, `SKILL.md`, `mcp_config.json` — OWASP Agentic ASI01); (3) no cryptographic proof — a green log is not a signed CycloneDX 1.6 SBOM or VEX statement.
2. **The binding regulatory clock** — Sept 11, 2026: Article 14 active-exploit reporting live (24-hour ENISA early warning); Dec 11, 2027: CE marking + SBOM + Annex VII enforcement (penalties up to €15M or 2.5% global turnover). Applies to any vendor selling into the EU — SF, Bengaluru, or Berlin.
3. **Comparison table** — Legacy SAST/SCA (Snyk, Semgrep) vs VerdictCI across: pre-install slopsquatting firewall (MCP), agent-config scan, offline zero-telemetry CLI, signed SBOM+AIBOM, flat unlimited-user pricing.
4. **Step-by-step (60 seconds)** — Step 1: `npx verdictci check` (zero-config, zero source upload). Step 2: add the 6-line GitHub Action (single sticky PR comment, risk-ordered). Step 3: connect `@verdictci/mcp` to Antigravity 2 / Claude Code so fake packages are blocked *inside* the agent loop. Step 4: `npx verdictci sbom` → signed CycloneDX 1.6 AIBOM + public receipt `/v/[id]`.
5. **What the checks actually are** — deterministic rule table: VCI-DEP-001/002/003 (nonexistent / <30-day-old / Levenshtein ≤1 lookalike), VCI-SEC01 (placeholder secrets), VCI-SSRF01 (unvalidated fetch), VCI-ASI01–10 (config poisoning), evidence levels L0/L1/L2.
6. **FAQ block** (matches FAQPage JSON-LD):
   - *What is slopsquatting?* → lead definition.
   - *Does VerdictCI upload my code?* → No. Scanning runs locally/in CI; only structured findings + SBOM JSON leave the machine.
   - *Is it really free?* → Apache 2.0 core forever; Cloud from $0; Pro $29/mo when private repos/watchtower matter.
   - *When does the EU CRA apply?* → Reporting obligations live since Sept 11, 2026; full SBOM/CE enforcement Dec 11, 2027 for products sold into the EU.
   - *How is this different from Snyk/Semgrep?* → Pre-install + agent-loop interception + signed CRA dossiers + unlimited-user pricing.
7. **Close** — CTA: run `npx verdictci check`; embed the receipt badge; GitHub link.

---

## Post 2 (Week 2): "OWASP Agentic Top 10: Field Guide with Copy-Paste VerdictCI Rules"
Outline: one section per ASI01–ASI10 → what it looks like in real repos (redacted) → the exact VerdictCI rule that catches it → the fix prompt your agent runs. CTA: `npx verdictci check` flags 4 of 10 on a typical agent-configured repo.

## Post 3 (Week 4): "EU CRA December 2027: The Exact SBOM / VEX / Annex VII Checklist"
Outline: who's in scope → the 5 deliverables (machine-readable SBOM per version, VEX statements, 24h ENISA process, 10-year retention, Annex VII dossier) → penalty math → how Watchtower automates each → checklist download (email optional). Buyer-intent anchor for Team/Enterprise.

## Post 4 (Week 5): "Slopsquatting Benchmark: 100 Real Agent Sessions"
Outline: methodology (local runs, redacted), hallucination rate by agent/model, repeat-name determinism, top hallucinated namespaces → the raw data CSV → reproducible harness repo (backlink magnet for HN/r/netsec).
