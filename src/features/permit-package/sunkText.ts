/**
 * 5.28 — written parts of the sunk low module ("jos îngropat", R11): the
 * memoriu (height stack, entrance, base, maintenance, site checklist), the
 * assembly stage and the maintenance rows. Pure Romanian text from
 * sunkBase.ts / siteChecklist.ts; used by memoriu.ts and exploatare.ts only
 * when the project uses the sunk variant. Orientative, engineer to confirm.
 */
import { roNum } from "./conformity";
import { rowLength } from "@/features/design/sharedWalls";
import { buildUp } from "./drawings/geometry";
import type { TextSection } from "./memoriu";
import { SITE_CHECKS } from "./siteChecklist";
import { SUNK_LAYERS_RO, SUNK_LEVELS as LV, SUNK_MAINTENANCE_RO, SUNK_PLAN, digVolumeM3 } from "./sunkBase";
import type { PackageInputs, ProjectData } from "./types";

type P = PackageInputs["project"];
const tn = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : "±"}${roNum(Math.abs(v))}`;

/** Is the package drawn / written for the sunk base? (pads only; a concrete raft is never sunk). */
export const sunkProject = (p: Pick<ProjectData, "heightVariant" | "foundation">) => buildUp(p).sunk;

export function sunkHeightStackRo(p: P): string {
  const b = buildUp(p);
  return `Înălțimea totală, măsurată de la terenul natural, rezultă din: modulul coborât cu ${roNum(-b.groundGap)} m sub terenul natural (dedesubtul casetei la ${tn(LV.cassetteBottom)}) + ${roNum(b.floor)} m casetă de pardoseală + ${roNum(b.clear)} m înălțime liberă + ${roNum(b.roof)} m acoperiș plat = ${roNum(b.total)} m peste terenul natural. Variantele de modul jos (jos și jos îngropat) sunt singurele care pot intra la art. 299 alin. (2) lit. c).`;
}

export function sunkEntranceRo(): string {
  return `Pardoseala finită (±0,00) este la ${tn(LV.floorTop)} m față de terenul natural, deci intrarea este practic la nivel, fără treaptă: în fața ușii se așază un grătar metalic detașabil de ${Math.round(SUNK_PLAN.grating * 100)} cm lățime, la ≈ ${tn(LV.grating)} m, peste banda de pietriș; sub prag se montează o tablă cu margini ridicate, iar pragul are 2–3 cm.`;
}

/** "4. Soluția constructivă" → infrastructure paragraph. */
export function sunkInfrastructureRo(p: P): string {
  const vol = digVolumeM3(rowLength(p.gridCols), rowLength(p.gridRows));
  return `Infrastructură (modul jos îngropat). Modulul stă într-o cuvă drenată umplută cu pietriș, fără beton și fără fundație: săpătură de ≈ ${roNum(-LV.dishBottom)} m (≈ ${roNum(vol, 1)} m³), cu ${roNum(SUNK_PLAN.overhang)} m în plus pe fiecare latură, geotextil, piatră spartă compactată, pat de pietriș și dren perimetral. Caseta de pardoseală se reazemă pe reazeme reglabile, cu dedesubtul la ${tn(LV.cassetteBottom)} m și pardoseala la ${tn(LV.floorTop)} m față de terenul natural. Lemnul nu stă în pământ: sub casetă rămâne un spațiu ventilat de 15 cm deasupra pietrișului (DIN 68800-2, varianta cu pietriș 16/32), iar caseta rămâne în clasa de utilizare 3.1 (EN 335). La demontare, modulul și reazemele se ridică, pietrișul se poate refolosi, iar groapa se umple. Detaliu: planșa A-07.`;
}

/** Extra memoriu sections: the base layer by layer, maintenance duties, site checklist. */
export function sunkSectionsRo(): TextSection[] {
  return [
    {
      title: "4.1. Baza modulului jos îngropat (cuvă drenată, planșa A-07)",
      paragraphs: [`Cote față de terenul natural (TN = ±0,00): fund săpătură ${tn(LV.dishBottom)} · piatră spartă ${tn(LV.stoneTop)} · pietriș ${tn(LV.gravelTop)} · dedesubtul casetei ${tn(LV.cassetteBottom)} · pardoseala finită ${tn(LV.floorTop)} · acoperiș ${tn(LV.roofTop)}.`],
      bullets: SUNK_LAYERS_RO.map((l, i) => `${i + 1}. ${l}.`),
    },
    {
      title: "4.2. Verificarea terenului (făcută de beneficiar înainte de comandă)",
      paragraphs: ["Varianta îngropată se execută numai pe un teren care a trecut toate verificările de mai jos (lista din dosarul clientului). Dacă una nu trece, se alege modulul mediu, pe reazeme deasupra terenului."],
      bullets: SITE_CHECKS.map((c) => `${c.memoRo}.`),
    },
    {
      title: "4.3. Întreținerea bazei (obligații ale proprietarului)",
      paragraphs: ["Baza funcționează numai dacă apa se scurge și aerul circulă sub modul:"],
      bullets: SUNK_MAINTENANCE_RO,
    },
  ];
}

/** Assembly stage 2 for the sunk base (exploatare.ts montaj). */
export function sunkSupportsStage(): TextSection {
  return {
    title: "Etapa 2 — Baza modulului jos îngropat: cuva drenată (planșa A-07)",
    paragraphs: ["Fără beton turnat. Se începe numai dacă terenul a trecut verificarea din dosar (apă, infiltrare, ieșire pentru dren, inundabilitate, tipul solului)."],
    bullets: [
      `Se trasează cuva: amprenta modulului + ${roNum(SUNK_PLAN.overhang)} m pe fiecare latură. Se sapă la ${tn(LV.dishBottom)} față de terenul natural; marginile se susțin cu bordură metalică L (sau taluz 1:2).`,
      "Se așterne geotextilul pe fund și pe margini; se pozează drenul DN100 perforat pe contur, cu pantă ≥ 1:50 spre puțul de infiltrare (≥ 3 m) sau spre aer liber, în piatră 16/32 înfășurată în geotextil.",
      `Se așterne piatra spartă 0/32 în două straturi de 10 cm, compactate, până la ${tn(LV.stoneTop)}; apoi pietrișul 16/32 până la ${tn(LV.gravelTop)}, cu pantă ușoară în afară pe banda de contur.`,
      `Se așază reazemele reglabile pe plăcuțe EPDM, după planul de fundare (A-02), și se reglează la ${tn(LV.cassetteBottom)}; peste fiecare se pune banda hidroizolantă. Verificare cu nivela, abatere orientativ ±5 mm.`,
      "După așezarea modulului: fusta din tablă perforată pe contur, șorțul de soclu cu lacrimar peste muchia casetei, tabla sub prag și grătarul de la ușă.",
      "Se toarnă apă în cuvă (sau se așteaptă o ploaie) și se verifică ieșirea drenului; se fotografiază fiecare strat pentru cartea tehnică.",
    ],
  };
}

/** Extra maintenance rows (exploatare.ts intretinere). */
export const SUNK_MAINTENANCE_ROWS = [
  { when: "Primăvara și toamna (modul îngropat)", what: "Se ridică și se curăță grătarul de la ușă; se curăță fusta perforată și banda de pietriș de frunze; se verifică ieșirea drenului și că apa nu stă în cuvă." },
  { when: "După ploi abundente (modul îngropat)", what: "Se verifică dacă apa s-a scurs din banda de pietriș în câteva ore; altfel se cheamă constructorul (drenul sau puțul de infiltrare trebuie curățat)." },
];
