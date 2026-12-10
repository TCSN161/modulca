/**
 * 5.31 — sample P3 order (fictional client and plot, no real personal data):
 * a garden office of two MEDIUM modules (3,00 m total, ~2,40 m clear,
 * 18 m²) on screw piles, by notification (art. 294 (2) a) (i)). Built
 * through the dossier like a real order (buildP3Inputs). The CNP is left
 * blank on purpose: the default is to write it by hand (privacy).
 * Generate the PDFs: PDF_OUT=<folder> npx vitest run src/features/permit-package/pdf/P3Package.test.tsx
 */
import type { ModuleConfig } from "@/features/design/store";
import { normalizeDossier } from "./dossier/types";
import { buildP3Inputs } from "./levels";
import type { PackageInputs } from "./types";

const base = { moduleType: "garden-office", floorFinish: "oak", wallColor: "white", furnitureOverrides: {}, heightVariant: "medium" };

export const SAMPLE_P3_MODULES: ModuleConfig[] = [
  { ...base, row: 0, col: 0, label: "M1", layoutPreset: "desk-wide",
    wallConfigs: { north: "solid", south: "door", east: "shared", west: "window" } } as ModuleConfig,
  { ...base, row: 0, col: 1, label: "M2", layoutPreset: "desk-wide",
    wallConfigs: { north: "window", south: "window", east: "window", west: "shared" } } as ModuleConfig,
];

export const SAMPLE_P3_DOSSIER = normalizeDossier({
  fullName: "Ioana Exemplescu (exemplu)",
  siteAddress: "Str. Teilor nr. 7",
  locality: "com. Exemplu",
  county: "Prahova",
  cadastralNo: "200123",
  landBookNo: "200123",
  rural: "yes",
  outsideProtected: "yes",
  otherAnnexesM2: 6,
  // Fictional 22 × 45 m plot, street on the south, house 11 × 9 m, office 3 m from the east limit, behind the house.
  sitePlan: { plot: { widthM: 22, depthM: 45 }, streetSide: "south", house: { x: 5, y: 7, w: 11, d: 9 }, annex: { x: 13, y: 24 } },
  p3: {
    idDocument: "seria XX nr. 000000, eliberat de SPCLEP Exemplu, la data 01.01.2020 (exemplu)",
    domicile: "com. Exemplu, sat Exemplu, Str. Teilor nr. 7, jud. Prahova, România (exemplu)",
    phone: "07xx xxx xxx",
    email: "exemplu@example.com",
    ownerRole: "owner",
    intravilan: "yes",
    metropolitan: "no",
    utr: "UTR L1 — locuințe individuale (exemplu)",
  },
});

export const SAMPLE_P3: PackageInputs = buildP3Inputs(SAMPLE_P3_MODULES, SAMPLE_P3_DOSSIER, {
  projectNo: "MCA-2026-0003",
  projectTitle: "Birou de grădină — anexă de două module medii",
  foundation: "screw-piles",
  date: "2026-12-10",
});

/** The same office on a concrete raft (variant c — the engineer designs it). */
export const SAMPLE_P3_CONCRETE: PackageInputs = buildP3Inputs(SAMPLE_P3_MODULES, SAMPLE_P3_DOSSIER, {
  projectNo: "MCA-2026-0004",
  projectTitle: "Birou de grădină — anexă de două module medii, pe radier",
  foundation: "concrete",
  date: "2026-12-10",
});
