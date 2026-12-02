/**
 * PT-2 — step-by-step texts per permit route, for the PermitTracker card.
 * Chat 2 (session 2.15), checked against the CATUC text; see
 * `docs/research/2026-11-30-R3-annex-permits.md` §6d and the R3b note.
 * Status: DRAFT, not reviewed by an architect or lawyer. Always show
 * `ROUTE_STEPS_DISCLAIMER` with the steps.
 */

import type { RouteResult } from "../route";
import { F1_STEPS, F2_STEPS } from "./noFormalities";
import { N1_STEPS, N2_STEPS, NH_STEPS } from "./notification";
import { AC_STEPS } from "./permit";
import { t, type RouteStep, type StepRouteKey, type StepText } from "./types";

export type { RouteStep, StepLang, StepRouteKey, StepText } from "./types";

export const ROUTE_STEPS_STATUS = "draft";

export const ROUTE_STEPS: Record<StepRouteKey, RouteStep[]> = {
  F1: F1_STEPS,
  F2: F2_STEPS,
  N1: N1_STEPS,
  N2: N2_STEPS,
  NH: NH_STEPS,
  AC: AC_STEPS,
};

export const ROUTE_STEPS_DISCLAIMER: StepText = t(
  "Ciornă informativă, nu consultanță juridică; nu este verificată de un arhitect. Decid certificatul de urbanism și primăria.",
  "Draft information, not legal advice; not reviewed by an architect. The urbanism certificate and the town hall decide.",
  "Informatief concept, geen juridisch advies; niet door een architect gecontroleerd. Het stedenbouwkundig attest en het gemeentehuis beslissen.",
);

/** Which step list belongs to a route result; null when the route is still unknown. */
export function stepRouteKey(result: Pick<RouteResult, "route" | "reasons">): StepRouteKey | null {
  const has = (r: RouteResult["reasons"][number]) => result.reasons.includes(r);
  if (result.route === "ac") return "AC";
  if (result.route === "none") return has("terracePergolaNoFormalities") ? "F2" : "F1";
  if (result.route === "notification") {
    if (has("attachedSanitaryTechnical")) return "N2";
    return has("houseQualifies") ? "NH" : "N1";
  }
  return null;
}
