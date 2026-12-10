/**
 * Sample P2 order (fictional client and plot): a one-module garden office,
 * low variant (≤ 2.5 m, flat roof), on pads. Used by the tests and to
 * generate the sample PDF (PDF_OUT=<folder> npm run test:run -- permit-package).
 */
import type { ModuleConfig } from "@/features/design/store";
import { buildProjectData } from "./projectData";
import type { PackageInputs } from "./types";
import { applySiteChecks } from "./sitePlan";

export const SAMPLE_MODULES: ModuleConfig[] = [
  {
    row: 0, col: 0, moduleType: "garden-office", label: "M1", layoutPreset: "desk-wide",
    floorFinish: "oak", wallColor: "white", furnitureOverrides: {},
    wallConfigs: { north: "solid", south: "door", east: "window", west: "solid" },
    heightVariant: "low",
  } as ModuleConfig,
];

export const SAMPLE_P2: PackageInputs = applySiteChecks({
  level: "P2",
  client: {
    fullName: "Ștefan Țăranu (exemplu)",
    plotAddress: "Str. Livezii nr. 12, sat Exemplu, com. Exemplu, jud. Ilfov",
    locality: "com. Exemplu",
    county: "Ilfov",
    cadastralNo: "123456",
    landBookNo: "123456",
    plotAreaM2: 1200,
  },
  site: {
    rural: "yes", intravilan: "yes", metropolitanArea: "no", protectedArea: "no",
    nextToHouse: "yes", otherAnnexesM2: 0, pugRespected: "yes",
  },
  // 5.30: fictional 24 × 50 m plot, street on the south, house 10 × 10 m, annex 4 m from the west limit, 6 m behind the house.
  sitePlan: { plot: { widthM: 24, depthM: 50 }, streetSide: "south", house: { x: 7, y: 6, w: 10, d: 10 }, annex: { x: 4, y: 22 } },
  project: buildProjectData(SAMPLE_MODULES, {
    projectNo: "MCA-2026-0001",
    projectTitle: "Birou de grădină — anexă de un modul",
    date: "2026-12-08",
  }),
});

/** 5.28: the same garden office on the sunk low module (~2,20 m clear, gravel dish, A-07 detail). */
export const SAMPLE_SUNK_MODULES: ModuleConfig[] = SAMPLE_MODULES.map((m) => ({ ...m, heightVariant: "sunk" }) as ModuleConfig);

export const SAMPLE_P2_SUNK: PackageInputs = applySiteChecks({
  ...SAMPLE_P2,
  // 5.30: the same plot drawn as a polygon (slightly skewed, from the cadastral plan) to show the polygon input.
  sitePlan: { ...SAMPLE_P2.sitePlan, plot: { points: [[0, 0], [24, 0], [25, 50], [-1, 49]] } },
  project: buildProjectData(SAMPLE_SUNK_MODULES, {
    projectNo: "MCA-2026-0002",
    projectTitle: "Birou de grădină — anexă de un modul, varianta jos îngropat",
    date: "2026-12-09",
  }),
});
