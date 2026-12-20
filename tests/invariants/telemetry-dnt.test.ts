import { describe, expect, it } from "vitest";
import { isTrackingSuppressed, shouldForwardIngestEvent } from "../../apps/api/src/telemetry.js";

describe("Telemetry DNT/GDPR Invariants", () => {
  it("suppresses tracking when DNT: 1 is set", () => {
    const headers = new Headers({ DNT: "1" });
    expect(isTrackingSuppressed(headers)).toBe(true);
    expect(shouldForwardIngestEvent(headers)).toBe(false);
  });

  it("suppresses tracking when Sec-GPC: 1 is set", () => {
    const headers = new Headers({ "Sec-GPC": "1" });
    expect(isTrackingSuppressed(headers)).toBe(true);
    expect(shouldForwardIngestEvent(headers)).toBe(false);
  });

  it("allows first-party telemetry when neither header opts out", () => {
    const headers = new Headers();
    expect(isTrackingSuppressed(headers)).toBe(false);
    expect(shouldForwardIngestEvent(headers)).toBe(true);
  });
});
