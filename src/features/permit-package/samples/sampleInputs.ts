/**
 * 5.25 — fictional sample orders per level (same client and plot as sample.ts),
 * used for the real drawings shown inside the skeleton PDFs.
 * P0: same garden office as P2 · P3: medium module (3,00 m) on a concrete raft ·
 * P3-Casă / P5: six standard modules (54 m²) · P4: one standard module in town.
 */
import type { ModuleConfig } from "@/features/design/store";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";
import { buildProjectData } from "../projectData";
import { SAMPLE_MODULES, SAMPLE_P2 } from "../sample";
import type { FoundationVariant, PackageInputs, SiteData } from "../types";
import type { SampleLevel, SampleLevelId } from "./types";
import { LEVEL_P0, LEVEL_P3 } from "./catalogP0P3";
import { LEVEL_P3_CASA, LEVEL_P4, LEVEL_P5 } from "./catalogP4P5";

export const SAMPLE_LEVELS: SampleLevel[] = [LEVEL_P0, LEVEL_P3, LEVEL_P3_CASA, LEVEL_P4, LEVEL_P5];

const withHeight = (mods: ModuleConfig[], h: HeightVariant) => mods.map((m) => ({ ...m, heightVariant: h }) as ModuleConfig);

type Walls = ModuleConfig["wallConfigs"];
const mod = (row: number, col: number, moduleType: string, layoutPreset: string, label: string, wallConfigs: Walls) =>
  ({ row, col, moduleType, label, layoutPreset, floorFinish: "oak", wallColor: "white", furnitureOverrides: {}, wallConfigs, heightVariant: "standard" }) as ModuleConfig;

/** 3 × 2 modules: living, kitchen, bath / bedroom, hallway, bedroom. Shared walls between neighbours. */
export const HOUSE_MODULES: ModuleConfig[] = [
  mod(0, 0, "living", "lounge", "M1", { north: "window", south: "shared", east: "shared", west: "window" }),
  mod(0, 1, "kitchen", "galley", "M2", { north: "window", south: "shared", east: "shared", west: "shared" }),
  mod(0, 2, "bathroom", "standard", "M3", { north: "window-high", south: "shared", east: "solid", west: "shared" }),
  mod(1, 0, "bedroom", "rest", "M4", { north: "shared", south: "window", east: "shared", west: "solid" }),
  mod(1, 1, "hallway", "entry", "M5", { north: "shared", south: "door", east: "shared", west: "shared" }),
  mod(1, 2, "bedroom", "workspace", "M6", { north: "shared", south: "window", east: "window", west: "shared" }),
];

const URBAN: SiteData = { ...SAMPLE_P2.site, rural: "no", intravilan: "yes" };

function inputs(level: PackageInputs["level"], modules: ModuleConfig[], no: string, title: string, foundation: FoundationVariant, site = SAMPLE_P2.site): PackageInputs {
  return {
    level,
    client: SAMPLE_P2.client,
    site,
    project: buildProjectData(modules, { projectNo: no, projectTitle: title, foundation, date: "2026-12-09" }),
  };
}

export interface SampleOrder { inp: PackageInputs; modules: ModuleConfig[] }

export function sampleOrder(id: SampleLevelId): SampleOrder {
  switch (id) {
    case "P0":
      return { inp: inputs("P0", SAMPLE_MODULES, "MCA-2026-0000", "Birou de grădină — concept", "pads"), modules: SAMPLE_MODULES };
    case "P3": {
      const m = withHeight(SAMPLE_MODULES, "medium");
      return { inp: inputs("P3", m, "MCA-2026-0003", "Birou de grădină — anexă, modul mediu 3,00 m", "concrete"), modules: m };
    }
    case "P3-CASA":
      return { inp: inputs("P3", HOUSE_MODULES, "MCA-2026-0030", "Locuință parter din 6 module (54 m²)", "concrete"), modules: HOUSE_MODULES };
    case "P4": {
      const m = withHeight(SAMPLE_MODULES, "standard");
      return { inp: { ...inputs("P4", m, "MCA-2026-0004", "Birou de grădină în oraș — modul înalt 3,30 m", "concrete", URBAN), client: { ...SAMPLE_P2.client, plotAddress: "Str. Exemplului nr. 7, Municipiul Exemplu, jud. Ilfov", locality: "Municipiul Exemplu" } }, modules: m };
    }
    case "P5":
      return { inp: inputs("P4", HOUSE_MODULES, "MCA-2026-0005", "Casă modulară din 6 module (54 m²) — P5 de definit", "concrete"), modules: HOUSE_MODULES };
  }
}
