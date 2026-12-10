/**
 * 5.32 — sample P4 orders (fictional client and plot, no real personal data):
 * the garden office of two MEDIUM modules (3,00 m total, 18 m²) from the P3
 * sample, now on an URBAN plot → building permit (CU → avize → D.T.A.C.).
 * Variant: the same office in a protected zone with access from a county
 * road (culture and road approvals required). Built through the dossier
 * like a real order (buildP4Inputs). The CNP stays blank (handwritten).
 * Generate the PDFs: PDF_OUT=<folder> npx vitest run src/features/permit-package/pdf/P4Package.test.tsx
 */
import { normalizeDossier } from "./dossier/types";
import { buildP4Inputs } from "./levelsP4";
import { SAMPLE_P3_MODULES } from "./sampleP3";
import type { PackageInputs } from "./types";

export const SAMPLE_P4_MODULES = SAMPLE_P3_MODULES;

export const SAMPLE_P4_DOSSIER = normalizeDossier({
  fullName: "Andrei Exemplescu (exemplu)",
  siteAddress: "Str. Castanilor nr. 14",
  locality: "mun. Exemplu",
  county: "Prahova",
  cadastralNo: "130456",
  landBookNo: "130456",
  rural: "no",
  outsideProtected: "yes",
  otherAnnexesM2: 0,
  // Fictional 16 × 38 m urban plot, street on the south, house 10 × 11 m, office in the back garden.
  sitePlan: { plot: { widthM: 16, depthM: 38 }, streetSide: "south", house: { x: 3, y: 6, w: 10, d: 11 }, annex: { x: 7.5, y: 27 } },
  p3: {
    idDocument: "seria XX nr. 000000, eliberat de SPCLEP Exemplu, la data 01.01.2021 (exemplu)",
    domicile: "mun. Exemplu, Str. Castanilor nr. 14, jud. Prahova, România (exemplu)",
    phone: "07xx xxx xxx",
    email: "exemplu@example.com",
    ownerRole: "owner",
    utr: "UTR L2 — locuințe individuale P+2 (exemplu)",
  },
});

export const SAMPLE_P4: PackageInputs = buildP4Inputs(SAMPLE_P4_MODULES, SAMPLE_P4_DOSSIER, {
  projectNo: "MCA-2026-0005",
  projectTitle: "Birou de grădină — anexă de două module medii, teren urban",
  foundation: "screw-piles",
  date: "2026-12-11",
  site: { roadAccess: "local" },
});

/** The same office in a protected zone, access from a county road: culture + road approvals required. */
export const SAMPLE_P4_PROTECTED: PackageInputs = buildP4Inputs(
  SAMPLE_P4_MODULES,
  { ...SAMPLE_P4_DOSSIER, outsideProtected: "no" },
  {
    projectNo: "MCA-2026-0006",
    projectTitle: "Birou de grădină — anexă de două module medii, zonă protejată",
    foundation: "screw-piles",
    date: "2026-12-11",
    site: { roadAccess: "county-national" },
  },
);
