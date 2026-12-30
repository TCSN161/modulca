import { describe, expect, it } from "vitest";
import { annexDossier, isAnnexProject, type DossierModule } from "./annexDossier";
import { USE_CASES, cellsOf } from "@/features/showcase/uses";
import { likelyPackage } from "@/features/showcase/packageLine";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";

const one = (moduleType: string, heightVariant?: HeightVariant, layoutPreset?: string): DossierModule[] =>
  [{ row: 0, col: 0, moduleType, heightVariant, layoutPreset }];

describe("annexDossier", () => {
  it("the height decides the papers and the price of a gazebo and a summer kitchen", () => {
    expect(annexDossier(one("gazebo", "low"))).toMatchObject({ route: "none", eur: 149 });
    expect(annexDossier(one("gazebo", "sunk"))).toMatchObject({ route: "none", eur: 149 });
    expect(annexDossier(one("gazebo", "medium"))).toMatchObject({ route: "notification", eur: 690 });
    expect(annexDossier(one("summer-kitchen", "low"))).toMatchObject({ route: "none", eur: 199 });
    expect(annexDossier(one("summer-kitchen"))).toMatchObject({ route: "notification", eur: 790 });
  });

  it("a use the law does not name is never promised without formalities", () => {
    for (const t of ["sauna", "garden-office", "artist-studio", "garden-lounge"]) {
      expect(annexDossier(one(t, "sunk")), t).toMatchObject({ route: "notification" });
    }
    expect(annexDossier(one("workshop", "low", "garden-shed"))).toMatchObject({ route: "none", eur: 149 });
    expect(annexDossier(one("workshop", "low", "workbench"))).toMatchObject({ route: "notification", eur: 790 });
  });

  it("the plot answers win: in a town it is a building permit", () => {
    expect(annexDossier(one("gazebo", "low"), { setting: "urban" })).toMatchObject({ route: "ac", eur: 990, from: true });
  });

  it("a house has no annex file; a terrace or a bathroom alone is not an annex", () => {
    expect(annexDossier(one("bedroom"))).toBeNull();
    expect(isAnnexProject([])).toBe(false);
    expect(isAnnexProject([{ moduleType: "terrace" }, { moduleType: "bathroom" }])).toBe(false);
    expect(isAnnexProject([{ moduleType: "gazebo" }, { moduleType: "living" }])).toBe(false);
  });

  it("says the same as the public page of every model", () => {
    let checked = 0;
    for (const u of USE_CASES) {
      const cells = cellsOf(u);
      const p = annexDossier(u.modules.map((m, i) => ({ ...cells[i], moduleType: m.type, layoutPreset: m.preset, heightVariant: u.height ?? "medium" })));
      if (!p) continue;
      checked++;
      expect(p, u.slug).toEqual(likelyPackage(u));
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });
});
