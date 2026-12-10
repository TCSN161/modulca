/**
 * 5.31 — level model: which package (P2 fără formalități / P3 notificare) a
 * project fits, and the P3 inputs. Pure; reuses the PermitTracker route logic
 * (design/permits/route.ts) so the app, the generator and the PDF agree.
 *
 * P3 = annex by notification, CATUC art. 294 (2) a) (i): rural intravilan,
 * ≤ 50 m² cumulated with the other annexes, may have a foundation, outside
 * protected zones, NOT in a rural locality of a metropolitan zone. In the app
 * it is the route of the medium (3,00 m) and tall (3,30 m) modules, of an
 * annex over 20 m², or of any annex on a foundation.
 *
 * P3 is NOT sold yet (no price, no checkout): this module only prepares the
 * documents. Draft, not reviewed by the partner architect.
 */
import type { ModuleConfig } from "@/features/design/store";
import { isP2Height } from "@/features/design/annex/moduleHeight";
import { checkPermitRoute, ANNEX_NOTIFICATION_MAX_M2, ANNEX_NO_FORMALITIES_MAX_M2, type PermitRoute, type RouteInputs } from "@/features/design/permits/route";
import { dossierToInputs, type P2Dossier } from "./dossier/types";
import { idDocumentRo } from "./dossier/p3";
import { buildProjectData } from "./projectData";
import { applySiteChecks } from "./sitePlan";
import type { FoundationVariant, PackageInputs, PackageLevel, ProjectData, SiteData, TriState } from "./types";

export { ANNEX_NOTIFICATION_MAX_M2 };

/** The levels the generator builds today (5.32: + P4 building permit). */
export type GeneratedLevel = Extract<PackageLevel, "P2" | "P3" | "P4">;

/** Is the package a notification package (designers sign, town hall at reception)? */
export const isNotification = (level: PackageLevel) => level === "P3";
/** 5.32: building permit package (CU → avize → DTAC → AC). */
export const isPermit = (level: PackageLevel) => level === "P4";
/** 5.32: designers sign and the authority attends the reception (P3 notification, P4 permit). */
export const isDesignerSigned = (level: PackageLevel) => level === "P3" || level === "P4";

const bool = (v: TriState): boolean | undefined => (v === "yes" ? true : v === "no" ? false : undefined);

/** Route of the annex from the package data (the same function as PermitTracker). */
export function annexRoute(project: Pick<ProjectData, "builtAreaM2" | "totalHeightM" | "foundation" | "annexKind">, site: SiteData): PermitRoute {
  const rural = site.rural === "no" ? "urban" : site.intravilan === "no" ? "extravilan" : site.rural === "yes" ? "rural-intravilan" : undefined;
  return checkPermitRoute({
    kind: "annex",
    grossAreaM2: project.builtAreaM2 + (site.otherAnnexesM2 ?? 0),
    setting: rural,
    protectedZone: bool(site.protectedArea),
    metropolitanZone: bool(site.metropolitanArea),
    annexHeightM: project.totalHeightM,
    annexLightweight: project.foundation === "pads",
    annexType: (project.annexKind ?? "garden-office") as RouteInputs["annexType"],
    attached: false,
    commercialUse: false,
  }).route;
}

/**
 * Which level the project needs: P2 when the annex stays low, ≤ 20 m² and
 * without foundation; P3 for the medium / tall module, > 20 m² (≤ 50 m²) or a
 * foundation. The site answers (intravilan, metropolitan zone) are checked on
 * the art. 294 sheet, not here.
 */
export function levelFor(project: Pick<ProjectData, "heightVariant" | "builtAreaM2" | "foundation">, otherAnnexesM2 = 0): GeneratedLevel {
  const small = project.builtAreaM2 + otherAnnexesM2 <= ANNEX_NO_FORMALITIES_MAX_M2;
  return isP2Height(project.heightVariant) && small && project.foundation === "pads" ? "P2" : "P3";
}

/**
 * 5.32 — the level switch with the site: P4 when the PermitTracker route is
 * the building permit (urban, protected zone, metropolitan rural locality,
 * over 50 m² cumulated, extravilan); otherwise P2 / P3 as levelFor says.
 */
export function levelForSite(project: Pick<ProjectData, "heightVariant" | "builtAreaM2" | "foundation" | "totalHeightM" | "annexKind">, site: SiteData): GeneratedLevel {
  return annexRoute(project, site) === "ac" ? "P4" : levelFor(project, site.otherAnnexesM2 ?? 0);
}

export type P3BlockReason = "no-modules" | "area" | "urban" | "protected" | "metropolitan" | "fits-p2";

export interface P3Eligibility {
  ok: boolean;
  reasons: P3BlockReason[];
}

/** Can this project be documented as P3? (Preparation only: P3 is not on sale.) */
export function p3Eligibility(inp: Pick<PackageInputs, "project" | "site">): P3Eligibility {
  const { project, site } = inp;
  if (!project.moduleCount) return { ok: false, reasons: ["no-modules"] };
  const reasons: P3BlockReason[] = [];
  if (project.builtAreaM2 + (site.otherAnnexesM2 ?? 0) > ANNEX_NOTIFICATION_MAX_M2) reasons.push("area");
  if (site.rural === "no" || site.intravilan === "no") reasons.push("urban");
  if (site.protectedArea === "yes") reasons.push("protected");
  if (site.metropolitanArea === "yes") reasons.push("metropolitan");
  if (!reasons.length && levelFor(project, site.otherAnnexesM2 ?? 0) === "P2") reasons.push("fits-p2");
  return { ok: reasons.length === 0 || (reasons.length === 1 && reasons[0] === "fits-p2"), reasons };
}

export interface P3BuildOptions {
  projectNo: string;
  projectTitle: string;
  /** P3 default: screw piles (no concrete, engineer confirms); concrete raft = engineer designs. */
  foundation?: FoundationVariant;
  date?: string;
}

/** The package inputs (A client · B site · C project) for P3, from the dossier and its P3 part. */
export function buildP3Inputs(modules: ModuleConfig[], dossier: P2Dossier, o: P3BuildOptions): PackageInputs {
  const { client, site, sitePlan } = dossierToInputs(dossier);
  const p3 = dossier.p3 ?? {};
  const project = buildProjectData(modules, {
    projectNo: o.projectNo,
    projectTitle: o.projectTitle,
    foundation: o.foundation ?? "screw-piles",
    date: o.date,
  });
  return applySiteChecks({
    level: "P3",
    client: {
      ...client,
      ...(p3.cnp ? { cnp: p3.cnp } : {}),
      ...(idDocumentRo(p3) ? { idDocument: idDocumentRo(p3) } : {}),
      ...(p3.domicile ? { domicile: p3.domicile } : {}),
      ...(p3.phone ? { phone: p3.phone } : {}),
      ...(p3.email ? { email: p3.email } : {}),
      ...(p3.ownerRole ? { ownerRole: p3.ownerRole } : {}),
      ...(p3.plotAreaM2 ? { plotAreaM2: p3.plotAreaM2 } : {}),
    },
    site: {
      ...site,
      intravilan: p3.intravilan ? (p3.intravilan === "yes" ? "yes" : "no") : "unknown",
      metropolitanArea: p3.metropolitan ? (p3.metropolitan === "yes" ? "yes" : "no") : "unknown",
      ...(p3.utr ? { utr: p3.utr } : {}),
    },
    project,
    ...(sitePlan ? { sitePlan } : {}),
  });
}
