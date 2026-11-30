/**
 * PT-3 — probable permit route under CATUC (Law 169/2026). Pure, no I/O.
 *
 * Source: KB `06-regulations/RO/catuc-169-2026.new.md` §3 + §3.1 and
 * `building-permit-process.new.md` §2, §4.1, §5 (Chat 2 F6, draft awaiting the
 * partner architect's review). The certificate of urbanism decides in the end
 * (art. 257), so the UI must call the result "probable".
 *
 * House → notification (art. 294 (2) a) (ii)) only if ALL hold: rural
 *   intravilan, outside protected zones, P or D+P, no basement, ≤ 150 m² gross.
 *   Otherwise AC (art. 259). Metropolitan-zone communes: the law text repeats
 *   the exclusion only for annexes, not houses → still notification, with a note.
 * Annex (outbuilding of a single-family house) →
 *   none (art. 299 (2) c)): rural, ≤ 20 m², ≤ 2.5 m, no foundation, demountable,
 *     wood/metal structure;
 *   notification (art. 294 (2) a) (i)): rural intravilan, outside protected
 *     zones, ≤ 50 m², NOT in a rural locality of a metropolitan zone;
 *   else AC.
 * Missing answers that the decision needs → "unknown" + `missing`.
 */

export type BuildingKind = "house" | "annex";
/** P = ground floor, D+P = semi-basement + ground floor, P+M = attic, P+1, P+2 or more */
export type Levels = "P" | "D+P" | "P+M" | "P+1" | "P+2+";
export type Setting = "rural-intravilan" | "urban" | "extravilan";
export type PermitRoute = "ac" | "notification" | "none" | "unknown";

export interface RouteInputs {
  kind: BuildingKind;
  levels: Levels;
  /** subsol (full basement). A semi-basement (demisol) is `levels: "D+P"`. */
  basement: boolean;
  /** suprafață desfășurată, m² */
  grossAreaM2: number;
  setting: Setting;
  /** protected zone or protection zone of a historic monument */
  protectedZone: boolean;
  /** rural locality inside a metropolitan zone (matters for annexes 20–50 m²) */
  metropolitanZone: boolean;
  /** annex only: height in m */
  annexHeightM: number;
  /** annex only: no foundation, provisional, demountable, wood or metal structure */
  annexLightweight: boolean;
}

/** Why the route is what it is. Codes → i18n `permitRoute.reason.*`. */
export type RouteReason =
  | "notRural"
  | "protectedZone"
  | "basement"
  | "levels"
  | "areaOver150"
  | "houseQualifies"
  | "annexNoFormalities"
  | "annexQualifies"
  | "annexOver50"
  | "annexMetropolitan";

/** Extra notes to show with the result. Codes → i18n `permitRoute.note.*`. */
export type RouteNote =
  | "cuDecides"
  | "metropolitanHouse"
  | "notificationProject"
  | "notificationStudies"
  | "environmentalImpact"
  | "annexMaybeNoFormalities"
  | "heritageRulesApply";

export interface RouteResult {
  route: PermitRoute;
  /** CATUC articles behind the result, in reading order */
  articles: string[];
  reasons: RouteReason[];
  notes: RouteNote[];
  /** inputs still needed when route = unknown */
  missing: (keyof RouteInputs)[];
}

export const HOUSE_NOTIFICATION_MAX_M2 = 150;
export const ANNEX_NOTIFICATION_MAX_M2 = 50;
export const ANNEX_NO_FORMALITIES_MAX_M2 = 20;
export const ANNEX_NO_FORMALITIES_MAX_HEIGHT_M = 2.5;

const ART_AC = "art. 259";
const ART_CU = "art. 257";
const ART_NOTIF_HOUSE = "art. 294 alin. (2) lit. a) pct. (ii)";
const ART_NOTIF_ANNEX = "art. 294 alin. (2) lit. a) pct. (i)";
const ART_NOTIF_PROC = "art. 295–298";
const ART_NONE = "art. 299 alin. (2) lit. c)";

function isValidArea(a: unknown): a is number {
  return typeof a === "number" && Number.isFinite(a) && a > 0;
}

function unknown(missing: (keyof RouteInputs)[]): RouteResult {
  return { route: "unknown", articles: [ART_CU], reasons: [], notes: ["cuDecides"], missing };
}

function need(inp: Partial<RouteInputs>, keys: (keyof RouteInputs)[]): (keyof RouteInputs)[] {
  return keys.filter((k) => (k === "grossAreaM2" ? !isValidArea(inp[k]) : inp[k] === undefined));
}

export function checkPermitRoute(inp: Partial<RouteInputs>): RouteResult {
  if (!inp.kind) return unknown(["kind"]);
  return inp.kind === "annex" ? annexRoute(inp) : houseRoute(inp);
}

function houseRoute(inp: Partial<RouteInputs>): RouteResult {
  const missing = need(inp, ["levels", "basement", "grossAreaM2", "setting", "protectedZone"]);
  // Any one known disqualifier already means AC, even with other answers missing.
  const reasons: RouteReason[] = [];
  if (inp.setting !== undefined && inp.setting !== "rural-intravilan") reasons.push("notRural");
  if (inp.protectedZone === true) reasons.push("protectedZone");
  if (inp.basement === true) reasons.push("basement");
  if (inp.levels !== undefined && inp.levels !== "P" && inp.levels !== "D+P") reasons.push("levels");
  if (isValidArea(inp.grossAreaM2) && inp.grossAreaM2 > HOUSE_NOTIFICATION_MAX_M2) reasons.push("areaOver150");

  if (reasons.length > 0) {
    return { route: "ac", articles: [ART_AC, ART_NOTIF_HOUSE, ART_CU], reasons, notes: ["cuDecides"], missing: [] };
  }
  if (missing.length > 0) return unknown(missing);

  const notes: RouteNote[] = ["cuDecides", "notificationProject", "notificationStudies", "environmentalImpact"];
  if (inp.metropolitanZone === true) notes.splice(1, 0, "metropolitanHouse");
  return {
    route: "notification",
    articles: [ART_NOTIF_HOUSE, ART_NOTIF_PROC, ART_CU],
    reasons: ["houseQualifies"],
    notes,
    missing: [],
  };
}

function annexRoute(inp: Partial<RouteInputs>): RouteResult {
  const base = need(inp, ["grossAreaM2", "setting", "protectedZone"]);
  if (inp.setting !== undefined && inp.setting !== "rural-intravilan") {
    return { route: "ac", articles: [ART_AC, ART_CU], reasons: ["notRural"], notes: ["cuDecides"], missing: [] };
  }
  if (base.length > 0) return unknown(base);
  const area = inp.grossAreaM2 as number;

  // art. 299 (2) c): no formalities. Protected zones are not excluded by the
  // article, but heritage rules still apply (art. 299 (3)).
  const smallEnough = area <= ANNEX_NO_FORMALITIES_MAX_M2;
  if (
    smallEnough &&
    inp.annexLightweight === true &&
    typeof inp.annexHeightM === "number" &&
    inp.annexHeightM <= ANNEX_NO_FORMALITIES_MAX_HEIGHT_M
  ) {
    return {
      route: "none",
      articles: [ART_NONE, ART_CU],
      reasons: ["annexNoFormalities"],
      notes: inp.protectedZone ? ["cuDecides", "heritageRulesApply"] : ["cuDecides"],
      missing: [],
    };
  }
  const maybeNone: RouteNote[] =
    smallEnough && (inp.annexLightweight === undefined || inp.annexHeightM === undefined)
      ? ["annexMaybeNoFormalities"]
      : [];

  if (inp.protectedZone) {
    return { route: "ac", articles: [ART_AC, ART_NOTIF_ANNEX, ART_CU], reasons: ["protectedZone"], notes: ["cuDecides", ...maybeNone], missing: [] };
  }
  if (area > ANNEX_NOTIFICATION_MAX_M2) {
    return { route: "ac", articles: [ART_AC, ART_NOTIF_ANNEX, ART_CU], reasons: ["annexOver50"], notes: ["cuDecides"], missing: [] };
  }
  if (inp.metropolitanZone === undefined) {
    const r = unknown(["metropolitanZone"]);
    return { ...r, notes: [...r.notes, ...maybeNone] };
  }
  if (inp.metropolitanZone) {
    return { route: "ac", articles: [ART_AC, ART_NOTIF_ANNEX, ART_CU], reasons: ["annexMetropolitan"], notes: ["cuDecides", ...maybeNone], missing: [] };
  }
  return {
    route: "notification",
    articles: [ART_NOTIF_ANNEX, ART_NOTIF_PROC, ART_CU],
    reasons: ["annexQualifies"],
    notes: ["cuDecides", ...maybeNone],
    missing: [],
  };
}
