// @vitest-environment node
// scripts/seed-demo-projects.mjs fills a public table: it may only hold labelled concepts.
import { describe, expect, it } from "vitest";
import { CONCEPTS, conceptProblems } from "../../../scripts/seed-demo-projects.mjs";

describe("featured_projects seeder", () => {
  it.each(CONCEPTS.map((c) => [c.slug, c] as const))("%s is a labelled concept without claims", (_slug, c) => {
    expect(conceptProblems(c)).toEqual([]);
    expect(c.module_count).toBe(c.design_data.modules.length);
    expect(`${c.title} ${c.description}`).not.toMatch(/Romania|Cluj|built|certified|passive|solar|permit|ROI|€|\d+ days/i);
  });

  it("refuses a row that looks like a real project", () => {
    const c = CONCEPTS[0];
    expect(conceptProblems({ ...c, subtitle: "Family retreat" })).toHaveLength(1);
    expect(conceptProblems({ ...c, location: "Cluj-Napoca, Romania" })).toHaveLength(1);
    expect(conceptProblems({ ...c, assembly_duration_days: 18 })).toHaveLength(1);
    expect(conceptProblems({ ...c, highlights: ["Passive house certified"] })).toHaveLength(1);
  });
});
