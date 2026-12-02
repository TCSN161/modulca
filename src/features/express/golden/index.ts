/**
 * Golden briefs (spec v1 §7) — fixed, deterministic Express inputs for the
 * unit pipeline test (golden.test.ts) and the Playwright E2E
 * (tests/e2e/express-golden.spec.ts). `source: "golden"`: no Claude parsing.
 */
import type { AccountTier } from "@/features/auth/types";
import type { ExpressAnswers } from "../types";
import g1 from "./g1-familie-cluj.json";
import g2 from "./g2-cuplu-brasov.json";
import g3 from "./g3-studio-urban.json";

export interface GoldenBrief {
  id: "G1" | "G2" | "G3";
  name: string;
  spec: string;
  place: string;
  /** Tier the brief is run with (module + render caps) */
  tier: AccountTier;
  /** Renders the user asked for; the MVP always plans ≤ 3 views */
  requestedRenders: number;
  answers: Partial<ExpressAnswers>;
  expect: {
    modules?: number;
    maxModules?: number;
    minBedrooms: number;
    roomTypes: string[];
    noRoomTypes?: string[];
    styleDirection: string;
    finishLevel: string;
    renders: number;
    warnings: string[];
    /** Products picked from PRODUCT_CATALOG (0 = known catalog gap) */
    minProducts: number;
    /** [min, max] € for design + products (computeProjectCost.grandTotal) */
    estimateEur: number[];
  };
  /** Where the code today differs from spec §7 (asserted as-is, raise when fixed) */
  knownGaps?: string[];
}

export const GOLDEN_BRIEFS = [g1, g2, g3] as GoldenBrief[];
