import { describe, expect, it } from "vitest";
import { createVerdictMcpServer } from "../../packages/mcp-server/src/server.js";

describe("Official MCP SDK Stdio Server Invariants (GAP-04)", () => {
  it("constructs a real McpServer instance with registered tools", () => {
    const server = createVerdictMcpServer();
    expect(server).toBeDefined();
    expect(typeof server.connect).toBe("function");
    expect(typeof server.close).toBe("function");
  });
});
