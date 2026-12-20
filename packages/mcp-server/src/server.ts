#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { handleGenerateSbom, handleScanDiff, handleVerifyPackage } from "./tools.js";

export function createVerdictMcpServer(): McpServer {
  const server = new McpServer({
    name: "verdictci-mcp",
    version: "0.1.0",
  });

  server.tool(
    "verify_package",
    "Verify an npm or PyPI package against the hardcoded registry allowlist and Levenshtein typosquatting detector.",
    {
      ecosystem: z.enum(["npm", "pypi"]),
      name: z.string().min(1).max(214),
    },
    async ({ ecosystem, name }) => {
      const verdict = await handleVerifyPackage({ ecosystem, name });
      return {
        content: [{ type: "text", text: JSON.stringify(verdict, null, 2) }],
      };
    },
  );

  server.tool(
    "scan_diff",
    "Run deterministic OWASP Agentic Top 10, secret, SSRF, and policy-tamper rules on file text.",
    {
      filePath: z.string().min(1),
      content: z.string(),
    },
    async ({ filePath, content }) => {
      const result = handleScanDiff({ filePath, content });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    "generate_sbom",
    "Generate a deterministic CycloneDX 1.6 SBOM/AIBOM from dependency descriptors.",
    {
      dependencies: z.array(
        z.object({
          ecosystem: z.enum(["npm", "pypi"]),
          name: z.string().min(1),
          specifier: z.string(),
          source: z.string(),
        }),
      ),
    },
    async ({ dependencies }) => {
      const sbom = handleGenerateSbom({ dependencies });
      return {
        content: [{ type: "text", text: JSON.stringify(sbom, null, 2) }],
      };
    },
  );

  return server;
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("server.js") || process.argv[1].endsWith("server.ts"));

if (isDirectRun) {
  const server = createVerdictMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
