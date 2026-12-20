import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface StoryboardScene {
  id: string;
  startSec: number;
  endSec: number;
  title: string;
  voiceover: string;
}

interface Storyboard {
  title: string;
  durationSeconds: number;
  outputFile: string;
  scenes: StoryboardScene[];
}

describe("Video storyboard invariants (P13-T6)", () => {
  const storyboardPath = resolve(process.cwd(), "video/storyboard.json");
  const storyboard = JSON.parse(readFileSync(storyboardPath, "utf8")) as Storyboard;

  it("keeps total duration <= 75 seconds with required scenes", () => {
    expect(storyboard.durationSeconds).toBeGreaterThan(0);
    expect(storyboard.durationSeconds).toBeLessThanOrEqual(75);
    expect(storyboard.scenes.map((s) => s.id)).toEqual(["hook", "scan", "receipt", "watchtower"]);
  });

  it("has contiguous non-overlapping scenes covering 0..durationSeconds", () => {
    let cursor = 0;
    for (const scene of storyboard.scenes) {
      expect(scene.startSec).toBe(cursor);
      expect(scene.endSec).toBeGreaterThan(scene.startSec);
      expect(scene.voiceover.trim().length).toBeGreaterThan(0);
      cursor = scene.endSec;
    }
    expect(cursor).toBe(storyboard.durationSeconds);
  });
});
