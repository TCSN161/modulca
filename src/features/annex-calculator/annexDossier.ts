/**
 * The likely route and the public price of the paper file ("dosar") for the annex a person
 * is designing. One source for the height question, the locks and the Finalize step.
 *
 * Nothing is typed here: the route comes from permits/route.ts, the price from projectPrices.ts
 * (the public list). An estimate for the usual case (village, next to a house, outside a protected
 * zone) until the person answers the permit questions; the checkout has its own rules on the server.
 */
import { annexKindForRoomType, annexKindOf, annexType, isGardenBathroom, type AnnexKind } from "@/features/design/annex/annexTypes";
import { heightSpec, tallestVariant, type HeightVariant } from "@/features/design/annex/moduleHeight";
import { checkPermitRoute, likelyAnnexRoute, type RouteInputs } from "@/features/design/permits/route";
import { builtAreaM2 } from "@/features/design/sharedWalls";
import { projectGroup, projectPrice, type CalcKind, type ProjectPrice } from "./projectPrices";

export interface DossierModule {
  row: number;
  col: number;
  moduleType: string;
  layoutPreset?: string;
  heightVariant?: HeightVariant;
}

/** Rooms that may stand beside an annex, but do not make a project an annex by themselves. */
const COMPANIONS: Record<string, CalcKind> = { terrace: "terrace-pergola", bathroom: "bathroom" };

function useOf(m: Pick<DossierModule, "moduleType" | "layoutPreset">): CalcKind | null {
  const kind = annexKindOf(m);
  if (kind === "shed-workshop") return m.layoutPreset === "garden-shed" ? "shed" : "workshop";
  // a gazebo furnished as a lounge is a lounge: the law does not name it
  if (kind === "gazebo" && m.layoutPreset === "lounge") return "garden-lounge";
  return kind ?? COMPANIONS[m.moduleType] ?? null;
}

/** Every module is an annex function, and at least one is more than a terrace or a bathroom; or a bathroom on its own. */
export function isAnnexProject(modules: { moduleType: string }[]): boolean {
  return isGardenBathroom(modules) || modules.some((m) => !!annexKindForRoomType(m.moduleType)) &&
    modules.every((m) => !!annexKindForRoomType(m.moduleType) || m.moduleType in COMPANIONS);
}

/** Uses the law does not name go to notification (Costin, 27 Dec 2026: also the workshop and the lounge; the technical room the same way). */
function needsNotification(k: CalcKind): boolean {
  if (k === "shed") return false;
  if (k === "workshop" || k === "garden-lounge" || k === "technical") return true;
  return annexType(k as AnnexKind)?.likelyRoute?.route === "N1";
}

/** At least one module has a use the law does not name (sauna, office, workshop, lounge…). Also the checkout rule (sales/eligibility.ts). */
export function usesNeedNotification(modules: Pick<DossierModule, "moduleType" | "layoutPreset">[]): boolean {
  return modules.some((m) => {
    const use = useOf(m);
    return use !== null && needsNotification(use);
  });
}

/** Null for a house. `answers`: what the person said in the permit questions; only the plot answers are used. */
export function annexDossier(modules: DossierModule[], answers: Partial<RouteInputs> = {}): ProjectPrice | null {
  if (!isAnnexProject(modules)) return null;
  const uses = modules.map(useOf).filter((k): k is CalcKind => k !== null);
  const { setting, protectedZone, metropolitanZone, annexLightweight, attached = false, commercialUse = false } = answers;
  const inputs: Partial<RouteInputs> = {
    kind: "annex",
    annexType: isGardenBathroom(modules) ? "bathroom" : annexKindOf(modules.find((m) => annexKindForRoomType(m.moduleType))!),
    grossAreaM2: builtAreaM2(modules),
    annexHeightM: heightSpec(tallestVariant(modules.map((m) => m.heightVariant))).totalM,
    setting, protectedZone, metropolitanZone, annexLightweight, attached, commercialUse,
  };
  const found = (likelyAnnexRoute(inputs) ?? checkPermitRoute(inputs)).route;
  const route = found === "none" && usesNeedNotification(modules) ? "notification" : found;
  const dearest = [...uses].sort((a, b) => projectGroup(b).localeCompare(projectGroup(a)))[0];
  return projectPrice(route, dearest);
}
