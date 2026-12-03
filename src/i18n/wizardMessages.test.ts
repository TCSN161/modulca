import { describe, it, expect } from "vitest";
import en from "./messages/en.json";
import ro from "./messages/ro.json";
import nl from "./messages/nl.json";
import { dataKey } from "./useDataText";
import { STYLE_DIRECTIONS } from "@/features/design/styles";
import { PRODUCT_CATALOG } from "@/assets";
import { useMarketplaceStore } from "@/features/marketplace/store";
import { MODULE_TYPES, BUILDING_PRESETS, FINISH_LEVELS } from "@/shared/types";

const NAMESPACES = [
  "steps", "cloudSave", "featureGate", "moduleTypes", "moduleShort", "buildingPresets",
  "quickPresets", "choose", "land", "design", "style", "products",
] as const;

function leafKeys(node: unknown, prefix: string): string[] {
  if (typeof node === "string") return [prefix];
  return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) => leafKeys(v, `${prefix}.${k}`));
}

/** Every catalogue / demo string the translated steps put on screen. */
const DATA_STRINGS = [
  ...STYLE_DIRECTIONS.flatMap((s) => [
    s.label, s.tagline, s.description,
    ...s.palette.map((p) => p.label),
    ...s.materials.map((m) => m.label),
    ...s.keywords,
    ...s.products.flatMap((p) => [p.label, p.description, p.category]),
    ...s.moodImages.map((i) => i.label),
    ...s.renderImages.map((i) => i.label),
    s.floorDefault, s.wallDefault,
  ]),
  ...PRODUCT_CATALOG.flatMap((p) => [p.name, p.description, p.unit, ...(p.variants ?? []).map((v) => v.label)]),
  ...useMarketplaceStore.getState().terrains.flatMap((t) => [t.title, t.description]),
];

describe("wizard steps translations", () => {
  it.each(NAMESPACES)("%s has the same keys in en, ro and nl", (ns) => {
    const keys = leafKeys(en[ns], ns).sort();
    expect(leafKeys(ro[ns], ns).sort()).toEqual(keys);
    expect(leafKeys(nl[ns], ns).sort()).toEqual(keys);
  });

  it.each([["ro", ro], ["nl", nl]] as const)("%s covers the catalogue and demo data", (_, messages) => {
    const data = messages.data as Record<string, string>;
    const missing = [...new Set(DATA_STRINGS)].filter((s) => !data[dataKey(s)]);
    expect(missing).toEqual([]);
  });

  it("names every module type, building preset and finish level", () => {
    for (const m of MODULE_TYPES) {
      expect(en.moduleTypes).toHaveProperty([m.id]);
      expect(en.moduleShort).toHaveProperty([m.id]);
    }
    for (const p of BUILDING_PRESETS) expect(en.buildingPresets).toHaveProperty([p.id]);
    for (const f of FINISH_LEVELS) expect(en.design).toHaveProperty([`finish_${f.id}`]);
  });
});
