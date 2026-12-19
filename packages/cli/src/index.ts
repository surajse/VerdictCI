#!/usr/bin/env node
import fs from "node:fs";
import { runCheck, runSbom, runVerify } from "./commands.js";

const args = process.argv.slice(2);
const command = args[0] ?? "help";
const jsonMode = args.includes("--json") || Boolean(process.env.AI_AGENT);

function output(data: unknown, text: string) {
  if (jsonMode) {
    process.stdout.write(`${JSON.stringify(data)}\n`);
  } else {
    process.stdout.write(`${text}\n`);
  }
}

if (command === "check") {
  const target = args.find((a, i) => i > 0 && !a.startsWith("-"));
  const files =
    target && fs.existsSync(target) && fs.statSync(target).isFile()
      ? [{ filePath: target, content: fs.readFileSync(target, "utf8") }]
      : [];
  const result = runCheck(files);
  output(
    result,
    `VerdictCI check: ${result.verdict} (${result.findings.length} findings, ${result.criticalCount} critical)`,
  );
  process.exit(result.criticalCount > 0 ? 1 : 0);
}

if (command === "sbom") {
  const targetDir = args.find((a, i) => i > 0 && !a.startsWith("-")) ?? process.cwd();
  const sbom = runSbom(targetDir);
  output(
    sbom,
    `CycloneDX ${sbom.specVersion} SBOM generated with ${sbom.components.length} components.`,
  );
  process.exit(0);
}

if (command === "verify") {
  const receiptPath = args[1];
  const pubKeyPath = args[2];
  if (!receiptPath || !pubKeyPath) {
    output(
      { ok: false, error: "Usage: verdictci verify <receipt.json> <public.pem>" },
      "Usage: verdictci verify <receipt.json> <public.pem>",
    );
    process.exit(2);
  }
  const envelope = JSON.parse(fs.readFileSync(receiptPath, "utf8"));
  const pem = fs.readFileSync(pubKeyPath, "utf8");
  const valid = runVerify(envelope, pem);
  output({ valid }, valid ? "Receipt signature VALID." : "Receipt signature INVALID.");
  process.exit(valid ? 0 : 1);
}

output(
  { commands: ["check [file]", "sbom [dir]", "verify <receipt.json> <public.pem>"] },
  "Usage: verdictci <check|sbom|verify> [--json]",
);
