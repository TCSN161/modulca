/**
 * 5.31 — fișa de încadrare CATUC art. 294 alin. (2) lit. a) pct. (i) (package
 * P3, annex by notification), checked point by point like the art. 299 sheet:
 * rural intravilan, NOT a rural locality of a metropolitan zone, outside
 * protected zones, construction exterior to the single-family house,
 * ≤ 50 m² cumulated with the other annexes; a foundation is allowed.
 * Shared with the art. 299 sheet: the status scale, the distances row (A-00)
 * and the verdict. Draft, not legal advice: the architect confirms.
 */
import { measuredSiteChecks } from "./sitePlan";
import { distancesItem, roNum, type CheckStatus, type ConformityItem, type Eligibility } from "./conformity";
import { ANNEX_NOTIFICATION_MAX_M2 } from "@/features/design/permits/route";
import type { PackageInputs, TriState } from "./types";

const tri = (v: TriState): CheckStatus => (v === "yes" ? "ok" : v === "no" ? "fail" : "check");
const triRo = (v: TriState) => (v === "yes" ? "da" : v === "no" ? "nu" : "de confirmat (certificat de urbanism / extras CF)");

/** Uses named in art. 294 (2) a) (i); the others fall under "și altele asemenea" (architect confirms). */
const NAMED_USES = ["garage", "summer-kitchen", "bathroom", "terrace", "pergola", "pool"];

export const FOUNDATION_294_RO: Record<PackageInputs["project"]["foundation"], string> = {
  pads: "reazeme reglabile așezate pe teren (fără beton) — admis",
  "screw-piles": "piloți metalici înșurubați (fără beton) — admis; adâncimea se confirmă de inginer",
  concrete: "radier din beton armat — admis; se dimensionează și se semnează de inginerul structurist",
};

export function checkArt294(inp: Pick<PackageInputs, "site" | "project" | "sitePlan">): ConformityItem[] {
  const { site, project } = inp;
  const sc = measuredSiteChecks(inp);
  const nextToHouse: TriState = site.nextToHouse !== "unknown" ? site.nextToHouse : sc?.houseM != null ? "yes" : "unknown";
  const others = site.otherAnnexesM2;
  const cumulated = project.builtAreaM2 + (others ?? 0);
  const named = NAMED_USES.includes(project.annexKind ?? "");
  return [
    {
      id: "rural-intravilan",
      text: { ro: "Terenul este în intravilanul unei localități rurale.", en: "The plot is inside the built-up area of a rural locality.", nl: "Het perceel ligt binnen de bebouwde kom van een landelijke plaats." },
      status: site.rural === "no" || site.intravilan === "no" ? "fail" : site.rural === "yes" && site.intravilan === "yes" ? "ok" : "check",
      valueRo: `mediu rural: ${triRo(site.rural)} · intravilan: ${triRo(site.intravilan)}`,
    },
    {
      id: "not-metropolitan",
      text: {
        ro: "Localitatea rurală NU face parte dintr-o zonă metropolitană.",
        en: "The rural locality is NOT part of a metropolitan zone.",
        nl: "De landelijke plaats maakt GEEN deel uit van een metropolitane zone.",
      },
      status: site.metropolitanArea === "no" ? "ok" : site.metropolitanArea === "yes" ? "fail" : "check",
      valueRo: site.metropolitanArea === "no" ? "da (nu este în zonă metropolitană)" : site.metropolitanArea === "yes" ? "nu — este în zonă metropolitană" : "de confirmat la primărie",
    },
    {
      id: "not-protected",
      text: {
        ro: "Terenul este în afara zonelor construite protejate și a zonelor de protecție a monumentelor.",
        en: "The plot is outside protected built zones and monument protection zones.",
        nl: "Het perceel ligt buiten beschermde bebouwde zones en beschermingszones van monumenten.",
      },
      status: site.protectedArea === "no" ? "ok" : site.protectedArea === "yes" ? "fail" : "check",
      valueRo: site.protectedArea === "no" ? "da" : site.protectedArea === "yes" ? "nu" : "de confirmat",
    },
    {
      id: "next-to-house",
      text: {
        ro: "Este o construcție nouă exterioară locuinței unifamiliale existente, pe aceeași parcelă.",
        en: "It is a new construction exterior to the existing single-family house, on the same plot.",
        nl: "Het is een nieuw bouwwerk buiten de bestaande eengezinswoning, op hetzelfde perceel.",
      },
      status: tri(nextToHouse),
      valueRo: sc?.houseM != null && nextToHouse === "yes" ? `da — la ${roNum(sc.houseM)} m de locuință (A-00)` : triRo(nextToHouse),
    },
    {
      id: "use",
      text: {
        ro: "Funcțiunea este de anexă (garaj, terasă, pergolă, piscină, bucătărie de vară, chioșc, grup sanitar „și altele asemenea”).",
        en: "The use is an annex (garage, terrace, pergola, pool, summer kitchen, kiosk, sanitary room \"and the like\").",
        nl: "De functie is een bijgebouw (garage, terras, pergola, zwembad, zomerkeuken, kiosk, sanitair \"en dergelijke\").",
      },
      status: named ? "ok" : "check",
      valueRo: named ? project.useRo : `${project.useRo} — „și altele asemenea”, de confirmat de arhitect`,
    },
    {
      id: "area",
      text: {
        ro: `Suprafața construită este de cel mult ${ANNEX_NOTIFICATION_MAX_M2} m², cumulat cu celelalte anexe de pe parcelă.`,
        en: `Built area is at most ${ANNEX_NOTIFICATION_MAX_M2} m², together with the other annexes on the plot.`,
        nl: `De bebouwde oppervlakte is hoogstens ${ANNEX_NOTIFICATION_MAX_M2} m², samen met de andere bijgebouwen.`,
      },
      status: cumulated > ANNEX_NOTIFICATION_MAX_M2 ? "fail" : others === undefined ? "check" : "ok",
      valueRo: `${roNum(project.builtAreaM2)} m² + ${others === undefined ? "? (de declarat)" : `${roNum(others)} m² existente`} = ${roNum(cumulated)} m²`,
    },
    {
      id: "foundation",
      text: { ro: "Fundația este admisă (spre deosebire de art. 299).", en: "A foundation is allowed (unlike art. 299).", nl: "Een fundering is toegestaan (anders dan art. 299)." },
      status: "ok",
      valueRo: FOUNDATION_294_RO[project.foundation],
    },
    {
      id: "height",
      text: {
        ro: "Regim de înălțime parter; articolul nu fixează o înălțime maximă (se respectă PUG / RLU).",
        en: "Ground floor only; the article sets no maximum height (local rules apply).",
        nl: "Alleen gelijkvloers; het artikel legt geen maximale hoogte op (lokale regels gelden).",
      },
      status: "ok",
      valueRo: `parter, H max ${roNum(project.totalHeightM)} m de la teren`,
    },
    distancesItem(site, sc),
    {
      id: "pug",
      text: {
        ro: "Se respectă PUG / regulamentul local de urbanism (UTR, POT, CUT, retrageri).",
        en: "The local urbanism plan / rules are respected (zone, plot ratios, setbacks).",
        nl: "Het lokale bestemmingsplan wordt gerespecteerd (zone, bebouwingsgraad, afstanden).",
      },
      status: tri(site.pugRespected),
      valueRo: site.utr ? `${site.utr} — ${triRo(site.pugRespected)}` : triRo(site.pugRespected),
    },
  ];
}

export const ELIGIBILITY_294_RO: Record<Eligibility, string> = {
  eligible: "Se încadrează în art. 294 alin. (2) lit. a) pct. (i) — notificare.",
  conditional: "Se încadrează la notificare doar dacă se confirmă punctele marcate „de confirmat”.",
  "not-eligible": "NU se încadrează la notificare: este nevoie de autorizație de construire (P4).",
};
