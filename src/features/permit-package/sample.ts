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
    row: 0, col: 0, moduleType: "garden-office", label: "M1", layoutPreset: "desk-shelf",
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
