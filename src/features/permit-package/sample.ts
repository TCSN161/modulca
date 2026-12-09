/**
 * Sample P2 order (fictional client and plot): a one-module garden office,
 * low variant (≤ 2.5 m, flat roof), on pads. Used by the tests and to
 * generate the sample PDF (PDF_OUT=<folder> npm run test:run -- permit-package).
 */
import type { ModuleConfig } from "@/features/design/store";
import { buildProjectData } from "./projectData";
import type { PackageInputs } from "./types";

export const SAMPLE_MODULES: ModuleConfig[] = [
  {
    row: 0, col: 0, moduleType: "garden-office", label: "M1", layoutPreset: "desk-wide",
    floorFinish: "oak", wallColor: "white", furnitureOverrides: {},
    wallConfigs: { north: "solid", south: "door", east: "window", west: "solid" },
    heightVariant: "low",
  } as ModuleConfig,
];

export const SAMPLE_P2: PackageInputs = {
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
    distanceToBoundaryM: 2, distanceToHouseM: 6,
  },
  project: buildProjectData(SAMPLE_MODULES, {
    projectNo: "MCA-2026-0001",
    projectTitle: "Birou de grădină — anexă de un modul",
    date: "2026-12-08",
  }),
};

/** 5.28: the same garden office on the sunk low module (~2,20 m clear, gravel dish, A-07 detail). */
export const SAMPLE_SUNK_MODULES: ModuleConfig[] = SAMPLE_MODULES.map((m) => ({ ...m, heightVariant: "sunk" }) as ModuleConfig);

export const SAMPLE_P2_SUNK: PackageInputs = {
  ...SAMPLE_P2,
  project: buildProjectData(SAMPLE_SUNK_MODULES, {
    projectNo: "MCA-2026-0002",
    projectTitle: "Birou de grădină — anexă de un modul, varianta jos îngropat",
    date: "2026-12-09",
  }),
};
