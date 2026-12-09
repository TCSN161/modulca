/**
 * Art. 299 (2) c) CATUC — conditions for an annex built "without any
 * formality" (package P2), checked point by point. The same list is printed
 * on the compliance sheet the client signs (fisa-art299).
 * Draft, not legal advice; the urbanism certificate / town hall decides.
 */
import type { LocalText, PackageInputs, TriState } from "./types";
import { isSunk } from "@/features/design/annex/moduleHeight";

export type CheckStatus = "ok" | "fail" | "check";

export interface ConformityItem {
  id: string;
  /** Statement as printed on the sheet (Romanian is the legal text). */
  text: LocalText;
  status: CheckStatus;
  /** Value found, Romanian (e.g. "9,00 m² + 0,00 m² existente = 9,00 m²"). */
  valueRo: string;
}

export type Eligibility = "eligible" | "conditional" | "not-eligible";

/** Romanian number format, 2 decimals: 9 → "9,00". */
export const roNum = (n: number, digits = 2) => n.toFixed(digits).replace(".", ",");

const tri = (v: TriState, yes: CheckStatus = "ok"): CheckStatus =>
  v === "yes" ? yes : v === "no" ? "fail" : "check";
const triRo = (v: TriState) => (v === "yes" ? "da" : v === "no" ? "nu" : "de confirmat");

export const ANNEX_MAX_M2 = 20;
export const ANNEX_MAX_HEIGHT_M = 2.5;

export function checkArt299(inp: Pick<PackageInputs, "site" | "project">): ConformityItem[] {
  const { site, project } = inp;
  const others = site.otherAnnexesM2 ?? 0;
  const cumulated = project.builtAreaM2 + others;
  const foundation: CheckStatus =
    project.foundation === "pads" ? "ok" : project.foundation === "screw-piles" ? "check" : "fail";
  const sunk = isSunk(project.heightVariant) && project.foundation === "pads";
  const foundationRo = {
    pads: sunk
      ? "modul jos îngropat: reazeme reglabile într-o cuvă de pietriș drenată, fără beton turnat"
      : "reazeme reglabile pe plăcuțe EPDM, așezate pe teren, fără excavare și fără beton turnat",
    "screw-piles": "piloți înșurubați — de confirmat în scris de primărie (art. 295 alin. 9)",
    concrete: "fundație de beton — nu se încadrează (notificare sau autorizație)",
  }[project.foundation];

  return [
    {
      id: "rural",
      text: { ro: "Terenul este în mediul rural.", en: "The plot is in a rural area.", nl: "Het perceel ligt in landelijk gebied." },
      status: tri(site.rural),
      valueRo: triRo(site.rural),
    },
    {
      id: "next-to-house",
      text: {
        ro: "Anexa se află lângă o locuință unifamilială existentă, pe aceeași parcelă.",
        en: "The annex stands next to an existing single-family house on the same plot.",
        nl: "Het bijgebouw staat naast een bestaande eengezinswoning op hetzelfde perceel.",
      },
      status: tri(site.nextToHouse),
      valueRo: triRo(site.nextToHouse),
    },
    {
      id: "area",
      text: {
        ro: `Suprafața construită este de cel mult ${ANNEX_MAX_M2} m², cumulat cu celelalte anexe de pe parcelă.`,
        en: `Built area is at most ${ANNEX_MAX_M2} m², together with the other annexes on the plot.`,
        nl: `De bebouwde oppervlakte is hoogstens ${ANNEX_MAX_M2} m², samen met de andere bijgebouwen op het perceel.`,
      },
      status: site.otherAnnexesM2 === undefined && cumulated <= ANNEX_MAX_M2 ? "check" : cumulated <= ANNEX_MAX_M2 ? "ok" : "fail",
      valueRo: `${roNum(project.builtAreaM2)} m² + ${site.otherAnnexesM2 === undefined ? "? (de declarat)" : roNum(others) + " m² existente"} = ${roNum(cumulated)} m²`,
    },
    {
      id: "height",
      text: {
        ro: `Înălțimea maximă este de ${roNum(ANNEX_MAX_HEIGHT_M, 1)} m.`,
        en: `Maximum height is ${ANNEX_MAX_HEIGHT_M} m.`,
        nl: `De maximale hoogte is ${roNum(ANNEX_MAX_HEIGHT_M, 1)} m.`,
      },
      status: project.totalHeightM <= ANNEX_MAX_HEIGHT_M + 1e-9 ? "ok" : "fail",
      valueRo: `${roNum(project.totalHeightM)} m de la ${sunk ? "terenul natural" : "teren"}`,
    },
    {
      id: "no-foundation",
      text: { ro: "Construcția nu are fundație.", en: "The building has no foundation.", nl: "Het bouwwerk heeft geen fundering." },
      status: foundation,
      valueRo: foundationRo,
    },
    {
      id: "demountable",
      text: {
        ro: "Construcția este provizorie și demontabilă (module prefabricate prinse mecanic).",
        en: "The building is temporary and demountable (prefabricated modules, mechanical fixings).",
        nl: "Het bouwwerk is tijdelijk en demonteerbaar (prefab modules, mechanisch bevestigd).",
      },
      status: "ok",
      valueRo: "da, prin soluția constructivă",
    },
    {
      id: "material",
      text: {
        ro: "Structura este din lemn sau metal.",
        en: "The structure is timber or metal.",
        nl: "De draagstructuur is van hout of metaal.",
      },
      status: project.structure === "timber" ? "ok" : "fail",
      valueRo: "lemn (cadre din lemn)",
    },
    {
      id: "not-protected",
      text: {
        ro: "Terenul nu este într-o zonă protejată sau în zona de protecție a unui monument.",
        en: "The plot is not in a protected area or a monument's protection zone.",
        nl: "Het perceel ligt niet in een beschermd gebied of in de beschermingszone van een monument.",
      },
      status: site.protectedArea === "no" ? "ok" : site.protectedArea === "yes" ? "fail" : "check",
      valueRo: site.protectedArea === "no" ? "da (în afara zonei protejate)" : site.protectedArea === "yes" ? "nu" : "de confirmat",
    },
    {
      id: "pug",
      text: {
        ro: "Se respectă PUG / regulamentul local de urbanism, normele de calitate și Codul civil (distanțe față de vecini).",
        en: "Local urbanism plan / rules, quality norms and the Civil Code (distances to neighbours) are respected.",
        nl: "Het lokale bestemmingsplan, de kwaliteitsnormen en het Burgerlijk Wetboek (afstanden tot buren) worden gerespecteerd.",
      },
      status: tri(site.pugRespected),
      valueRo: triRo(site.pugRespected),
    },
  ];
}

export function eligibility(items: ConformityItem[]): Eligibility {
  if (items.some((i) => i.status === "fail")) return "not-eligible";
  if (items.some((i) => i.status === "check")) return "conditional";
  return "eligible";
}

export const ELIGIBILITY_RO: Record<Eligibility, string> = {
  eligible: "Se încadrează în art. 299 alin. (2) lit. c) — fără formalități.",
  conditional: "Se încadrează doar dacă se confirmă punctele marcate „de confirmat”.",
  "not-eligible": "NU se încadrează la „fără formalități”: este nevoie de notificare (P3) sau autorizație (P4).",
};
