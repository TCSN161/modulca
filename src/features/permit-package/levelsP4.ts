/**
 * 5.32 — package P4 (autorizație de construire): when it applies and its
 * inputs. CATUC: everything the annex routes P2 (art. 299) and P3
 * (art. 294 (2) a) (i)) do not cover — urban areas, protected zones, rural
 * localities of metropolitan zones, over 50 m² cumulated, extravilan. Same
 * route function as PermitTracker (levels.ts annexRoute), so the app, the
 * generator and the PDF agree. Two stages: CU (F_CU_04) → avize → DTAC (F_A_01).
 *
 * P4 is NOT sold (no price, no checkout): this module only prepares the
 * documents. Draft, not reviewed by the partner architect.
 */
import type { ModuleConfig } from "@/features/design/store";
import { ANNEX_NOTIFICATION_MAX_M2 } from "@/features/design/permits/route";
import type { P2Dossier } from "./dossier/types";
import { annexRoute, buildP3Inputs, levelFor, type P3BuildOptions } from "./levels";
import type { PackageInputs, SiteData } from "./types";

/** Why the annex needs a building permit (one or more), or why the site is still unclear. */
export type P4Reason = "urban" | "protected" | "metropolitan" | "area" | "extravilan" | "site-unknown";

export interface P4Eligibility {
  /** Can the P4 documents be prepared (there are modules)? */
  ok: boolean;
  /** The annex needs the building permit route (route "ac"). */
  permitRoute: boolean;
  reasons: P4Reason[];
  /** A lighter route is enough: the package can still be made, the app recommends the lighter level. */
  lighter?: "P2" | "P3";
}

/** Can this project be documented as P4? (Preparation only: P4 is not on sale.) */
export function p4Eligibility(inp: Pick<PackageInputs, "project" | "site">): P4Eligibility {
  const { project, site } = inp;
  if (!project.moduleCount) return { ok: false, permitRoute: false, reasons: [] };
  const reasons: P4Reason[] = [];
  if (site.rural === "no") reasons.push("urban");
  if (site.protectedArea === "yes") reasons.push("protected");
  if (site.metropolitanArea === "yes" && site.rural !== "no") reasons.push("metropolitan");
  if (project.builtAreaM2 + (site.otherAnnexesM2 ?? 0) > ANNEX_NOTIFICATION_MAX_M2) reasons.push("area");
  if (site.rural === "yes" && site.intravilan === "no") reasons.push("extravilan");
  const route = annexRoute(project, site);
  if (route === "unknown" || (!reasons.length && [site.rural, site.protectedArea].includes("unknown"))) reasons.push("site-unknown");
  const permitRoute = route === "ac";
  const lighter = !permitRoute && route !== "unknown" ? levelFor(project, site.otherAnnexesM2 ?? 0) : undefined;
  return { ok: true, permitRoute, reasons, ...(lighter === "P2" || lighter === "P3" ? { lighter } : {}) };
}

export interface P4BuildOptions extends P3BuildOptions {
  /** Site answers the P2/P3 dossier does not ask (e.g. access from a county / national road). */
  site?: Partial<SiteData>;
}

/**
 * The package inputs for P4, from the same dossier as P3 (A client · B site
 * · C project). The personal part is the P3 one (F_CU_04 / F_A_01 ask the
 * same identity fields). Default foundation for P4: screw piles (the
 * engineer confirms); a concrete raft is designed by the engineer.
 */
export function buildP4Inputs(modules: ModuleConfig[], dossier: P2Dossier, o: P4BuildOptions): PackageInputs {
  const p3 = buildP3Inputs(modules, dossier, o);
  // An urban plot has no "intravilan rural" question in the dossier: an urban locality is intravilan by default.
  const urban = p3.site.rural === "no";
  return {
    ...p3,
    level: "P4",
    site: {
      ...p3.site,
      ...(urban && p3.site.intravilan === "unknown" ? { intravilan: "yes" as const } : {}),
      ...(urban && p3.site.metropolitanArea === "unknown" ? { metropolitanArea: "no" as const } : {}),
      ...o.site,
    },
  };
}
