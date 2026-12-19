import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SAFETY_GATE = path.resolve(process.cwd(), ".agents/hooks/safety-gate.mjs");

function runSafetyGate(payload: unknown) {
  const input = typeof payload === "string" ? payload : JSON.stringify(payload);
  const res = spawnSync("node", [SAFETY_GATE], {
    input,
    encoding: "utf8",
    timeout: 5000,
  });
  return {
    status: res.status,
    stdout: (res.stdout || "").trim(),
    stderr: (res.stderr || "").trim(),
  };
}

describe("Antigravity Safety Gate Invariants", () => {
  it("denies destructive rm -rf commands with exit code 0", () => {
    const res = runSafetyGate({
      tool_name: "run_command",
      tool_input: { command: "rm -rf /" },
    });
    expect(res.status).toBe(0);
    const parsed = JSON.parse(res.stdout) as { decision?: string; reason?: string };
    expect(parsed.decision).toBe("deny");
    expect(parsed.reason).toContain("rm -rf");
  });

  it("denies reading or editing .env files with exit code 0", () => {
    const res = runSafetyGate({
      tool_name: "edit_file",
      tool_input: { path: ".env" },
    });
    expect(res.status).toBe(0);
    const parsed = JSON.parse(res.stdout) as { decision?: string; reason?: string };
    expect(parsed.decision).toBe("deny");
    expect(parsed.reason).toContain(".env");
  });

  it("allows safe commands with exit code 0 and empty object", () => {
    const res = runSafetyGate({
      tool_name: "run_command",
      tool_input: { command: "pnpm typecheck" },
    });
    expect(res.status).toBe(0);
    expect(JSON.parse(res.stdout)).toEqual({});
  });

  it("fails closed with exit code 0 on malformed JSON stdin", () => {
    const res = runSafetyGate("{not-valid-json");
    expect(res.status).toBe(0);
    const parsed = JSON.parse(res.stdout) as { decision?: string };
    expect(parsed.decision).toBe("deny");
  });
});
