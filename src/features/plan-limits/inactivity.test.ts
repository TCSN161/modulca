import { describe, it, expect } from "vitest";
import { inactivityStage, candidateCutoff, deletionDate } from "./inactivity";

const NOW = new Date("2026-12-03T00:00:00Z");
const DAY = 86_400_000;
const lastActiveFor = (daysLeft: number) => {
  const d = new Date(NOW.getTime() + daysLeft * DAY);
  d.setUTCMonth(d.getUTCMonth() - 24);
  return d.toISOString();
};

describe("inactivity (24 months, warnings 90/30/7)", () => {
  it("stages", () => {
    expect(inactivityStage(lastActiveFor(200), NOW)).toBe("active");
    expect(inactivityStage(lastActiveFor(80), NOW)).toBe("warn_90d");
    expect(inactivityStage(lastActiveFor(20), NOW)).toBe("warn_30d");
    expect(inactivityStage(lastActiveFor(3), NOW)).toBe("warn_7d");
    expect(inactivityStage(lastActiveFor(-1), NOW)).toBe("deletion_due");
  });
  it("cutoff and deletion date", () => {
    expect(inactivityStage(candidateCutoff(NOW), NOW)).toBe("warn_90d");
    expect(deletionDate("2025-01-15T00:00:00Z").toISOString()).toBe("2027-01-15T00:00:00.000Z");
  });
});
