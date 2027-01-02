/**
 * Low module (≤ 2,50 m total, ~1,90 m clear inside) + a use where people
 * stay (office, guest room, workshop …) → warning in the package: the clear
 * height is small, we recommend the medium or tall module (notification, P3).
 * Uses that fit the low module (shed / storage, gazebo, summer kitchen,
 * terrace, hallway) get no warning. Draft rule, not a legal limit: the P2
 * route itself only caps the total height (art. 299 (2) c)).
 */
import { heightSpec } from "@/features/design/annex/moduleHeight";
import type { ModuleConfig } from "@/features/design/store";
import { roNum } from "./conformity";
import type { LocalText, ProjectData } from "./types";

/** Room types where people stay or work for hours → Romanian name for the warning. */
export const LIVED_IN_RO: Record<string, string> = {
  "garden-office": "birou de grădină",
  office: "birou",
  bedroom: "cameră de oaspeți / dormitor",
  living: "cameră de zi",
  kitchen: "bucătărie",
  bathroom: "baie",
  sauna: "saună",
  workshop: "atelier",
  kiosk: "ghișeu de servire",
  "small-shop": "magazin mic",
  "service-room": "salon sau studio",
};

/** Romanian names of the lived-in uses placed on a low module (unique, in module order). */
export function livedInOnLow(modules: ModuleConfig[]): string[] {
  const out: string[] = [];
  for (const m of modules) {
    if ((m.heightVariant ?? "standard") !== "low") continue;
    const ro = LIVED_IN_RO[m.moduleType];
    if (ro && !out.includes(ro)) out.push(ro);
  }
  return out;
}

/** Warning sentence for the written parts and the plan sheet, or undefined. */
export function lowHeightWarningRo(p: Pick<ProjectData, "lowClearanceUsesRo">): string | undefined {
  const uses = p.lowClearanceUsesRo;
  if (!uses?.length) return undefined;
  const clear = roNum(heightSpec("low").clearM);
  const sunk = roNum(heightSpec("sunk").clearM);
  return `Atenție: înălțime liberă mică (${clear} m în modulul jos) pentru ${uses.join(", ")} — recomandăm varianta mai înaltă: modulul jos îngropat (≈ ${sunk} m liber, tot fără formalități, după verificarea terenului) sau modulul mediu (notificare, P3).`;
}

/** Same warning for the UI (RO / EN / NL). */
export const LOW_HEIGHT_UI: LocalText = {
  ro: "Înălțime liberă mică (~1,90 m) pentru o cameră folosită zilnic — recomandăm varianta mai înaltă: jos îngropat (~2,20 m, fără formalități, cu verificarea terenului) sau mediu (cu notificare).",
  en: "Low clear height (~1.90 m) for a room used every day — we recommend the taller option: low sunk (~2.20 m, no formalities, site check needed) or medium (with a notification).",
  nl: "Lage vrije hoogte (~1,90 m) voor een dagelijks gebruikte ruimte — we raden de hogere optie aan: laag verzonken (~2,20 m, zonder formaliteiten, terreincontrole nodig) of middelhoog (met een melding).",
};
