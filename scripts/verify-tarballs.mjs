#!/usr/bin/env node
/**
 * Packs publishable packages into a temp directory and verifies
 * required dist/ and LICENSE artifacts are present in each tarball.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PACKAGES = ["packages/scanner", "packages/cli", "packages/mcp-server"];
const REQUIRED_ENTRIES = ["package/dist/index.js", "package/dist/index.d.ts", "package/LICENSE"];

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "verdictci-tarballs-"));
const pnpmBin = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
let failed = false;

try {
  for (const pkgDir of PACKAGES) {
    const absPkg = path.resolve(process.cwd(), pkgDir);
    const licenseSrc = path.resolve(process.cwd(), "LICENSE");
    const licenseDst = path.join(absPkg, "LICENSE");
    const copiedLicense = !fs.existsSync(licenseDst);
    if (copiedLicense) {
      fs.copyFileSync(licenseSrc, licenseDst);
    }

    try {
      const packRes = spawnSync(pnpmBin, ["pack", "--pack-destination", tmpDir], {
        cwd: absPkg,
        encoding: "utf8",
        shell: process.platform === "win32",
      });
      if (packRes.status !== 0) {
        process.stderr.write(`FAILED pnpm pack for ${pkgDir}: ${packRes.stderr}\n`);
        failed = true;
        continue;
      }

      const tarballs = fs
        .readdirSync(tmpDir)
        .filter((f) => f.endsWith(".tgz"))
        .sort();
      const latest = tarballs[tarballs.length - 1];
      if (!latest) {
        process.stderr.write(`No tarball produced for ${pkgDir}\n`);
        failed = true;
        continue;
      }

      const tgzPath = path.join(tmpDir, latest);
      const listRes = spawnSync("tar", ["-tzf", tgzPath], { encoding: "utf8" });
      if (listRes.status !== 0) {
        process.stderr.write(`FAILED tar -tzf for ${latest}: ${listRes.stderr}\n`);
        failed = true;
        continue;
      }

      const entries = new Set(
        listRes.stdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean),
      );
      for (const req of REQUIRED_ENTRIES) {
        if (!entries.has(req)) {
          process.stderr.write(`MISSING ${req} in ${latest} (${pkgDir})\n`);
          failed = true;
        }
      }
      fs.unlinkSync(tgzPath);
      process.stdout.write(`VERIFIED tarball for ${pkgDir}: ${latest}\n`);
    } finally {
      if (copiedLicense && fs.existsSync(licenseDst)) {
        fs.unlinkSync(licenseDst);
      }
    }
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (failed) {
  process.exit(1);
}
process.stdout.write("All publishable package tarballs verified.\n");
