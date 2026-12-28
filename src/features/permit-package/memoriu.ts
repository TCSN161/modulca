/**
 * Memoriu tehnic simplificat P2 — Romanian text template filled from the
 * package inputs (spec §2: descriere, încadrare art. 299 (2) c) punct cu
 * punct, soluția constructivă, materiale și finisaje, instalații).
 * Pure: returns sections of paragraphs; the PDF only lays them out.
 * Draft, not reviewed by an architect.
 */
import { checkArt299, eligibility, ELIGIBILITY_RO, roNum, type CheckStatus } from "./conformity";
import { HEIGHT_ROUTE } from "@/features/design/annex/moduleHeight";
import { buildUp, entranceSteps } from "./drawings/geometry";
import { INSULATION_LINE_RO, ROOF_FORM_RO } from "./drawings/layers";
import { MVP_BUILDUP_RO } from "@/features/design/specs/tierBuildUps";
import { lowHeightWarningRo } from "./lowHeight";
import { roDate } from "./projectData";
import { rowLength } from "@/features/design/sharedWalls";
import { sunkEntranceRo, sunkHeightStackRo, sunkInfrastructureRo, sunkProject, sunkSectionsRo } from "./sunkText";
import { FIRM, PHASE_RO } from "./titleBlock";
import type { PackageInputs } from "./types";

export interface TextSection {
  title: string;
  paragraphs: string[];
  /** Bullet lines (rendered as a list after the paragraphs). */
  bullets?: string[];
}

export const STATUS_RO: Record<CheckStatus, string> = {
  ok: "îndeplinit",
  check: "de confirmat",
  fail: "NU este îndeplinit",
};

/** 5.29: " Ușa de intrare (90 × …): pe latura de sud, …." from the door data. */
function doorsLineRo(doors: string[] | undefined): string {
  if (!doors?.length) return "";
  return doors.length === 1
    ? ` Ușa de intrare, de 90 cm, este ${doors[0]}.`
    : ` Ușile de intrare, de 90 cm: ${doors.join("; ")}.`;
}

const blank = (v: string | number | undefined, dots = "……………") => (v === undefined || v === "" ? dots : String(v));

const FOUNDATION_TEXT: Record<PackageInputs["project"]["foundation"], string> = {
  pads:
    "Modulul se reazemă pe reazeme reglabile (plots din plastic sau oțel zincat, ori grinzi de lemn clasa 4), așezate pe plăcuțe EPDM / DPC pe un pat de pietriș compactat de 10 cm, fără excavare și fără beton turnat. Reazemele umplu cei 15 cm dintre teren și dedesubtul casetei și se reglează pe înălțime. La demontare, reazemele se ridică și terenul se readuce la starea inițială.",
  "screw-piles":
    "Modulul se reazemă pe piloți metalici înșurubați (Ø76 mm, L ≈ 1,0–1,5 m, zincați, cu placă de capăt), montați fără beton și scoși prin deșurubare la demontare. Întrucât legea nu definește „fundația”, încadrarea acestei variante la „fără formalități” se face numai după răspunsul scris al primăriei la cererea de încadrare (art. 295 alin. 9), anexată.",
  concrete:
    "Modulul se reazemă pe un radier din beton armat de 15 cm pe pat de pietriș. ATENȚIE: această variantă are fundație și nu se încadrează la art. 299 alin. (2) lit. c); lucrarea se face pe bază de notificare (P3) sau autorizație de construire (P4).",
};

/**
 * 5.23 (R10 §8): thermal wording — no energy-label claim, no guaranteed U.
 * Law 372/2005 art. 8 (1) e): stand-alone buildings under 50 m² useful area.
 */
export function thermalNoteRo(usableAreaM2: number): string {
  return usableAreaM2 < 50
    ? "Performanța termică: alcătuiri orientative; anexă independentă sub 50 m², cerințele minime Mc 001-2022 nu sunt obligatorii (Legea 372/2005 art. 8). Valorile U menționate sunt estimări, nu valori garantate."
    : "Performanța termică: alcătuiri orientative; la peste 50 m² suprafață utilă conformarea termică după Mc 001-2022 se verifică prin calcul de un specialist. Valorile U menționate sunt estimări, nu valori garantate.";
}

/** 5.23: how the total height is made (one stack, moduleHeight.ts) + the route of the chosen height. */
export function heightStackRo(project: PackageInputs["project"]): string {
  if (sunkProject(project)) return sunkHeightStackRo(project);
  const b = buildUp(project);
  const route = HEIGHT_ROUTE[project.heightVariant] === "P2"
    ? "Variantele de modul jos (jos și jos îngropat) sunt singurele care pot intra la art. 299 alin. (2) lit. c)."
    : "Varianta aleasă (mediu sau înalt) depășește 2,50 m: lucrarea se face pe bază de notificare (P3) sau autorizație de construire.";
  return `Înălțimea totală rezultă din: ${roNum(b.groundGap)} m spațiu sub modul + ${roNum(b.floor)} m casetă de pardoseală + ${roNum(b.clear)} m înălțime liberă + ${roNum(b.roof)} m acoperiș plat = ${roNum(b.total)} m. ${route}`;
}

/** 5.27 (A9): the entrance step(s) from the ground to the finished floor. */
export function entranceRo(project: PackageInputs["project"]): string {
  if (sunkProject(project)) return sunkEntranceRo();
  const b = buildUp(project);
  const s = entranceSteps(b);
  return `Pardoseala finită (±0,00) este la ${roNum(-b.groundLevel)} m peste teren; la intrare se prevede o treaptă din lemn (${s.risers} contratrepte de câte ${roNum(s.riser * 100, 0)} cm), demontabilă, așezată pe teren.`;
}

export function memoriuP2(inp: PackageInputs): TextSection[] {
  const { client, site, project } = inp;
  const items = checkArt299(inp);
  const verdict = ELIGIBILITY_RO[eligibility(items)];
  const modules = project.moduleCount === 1 ? "un modul prefabricat" : `${project.moduleCount} module prefabricate`;
  const dims = `${roNum(rowLength(project.gridCols))} × ${roNum(rowLength(project.gridRows))} m`; // 5.33e: n × 2.75 + 0.25
  const lowWarning = lowHeightWarningRo(project);

  return [
    {
      title: "1. Date generale",
      paragraphs: [],
      bullets: [
        `Denumirea lucrării: ${project.projectTitle}`,
        `Amplasament: ${client.plotAddress}`,
        `Nr. cadastral: ${blank(client.cadastralNo)} · Carte funciară nr.: ${blank(client.landBookNo)} · Suprafața terenului: ${client.plotAreaM2 ? roNum(client.plotAreaM2) + " m²" : "……… m²"}`,
        `Beneficiar: ${client.fullName}`,
        `Documentație întocmită de: ${FIRM.name} (fără semnătură de proiectant: nu este cerută de art. 299)`,
        `Faza: ${PHASE_RO[inp.level]} · Proiect nr. ${project.projectNo} · Data: ${roDate(project.date)}`,
      ],
    },
    {
      title: "2. Descrierea lucrării",
      paragraphs: [
        `Se propune amplasarea unei anexe gospodărești cu funcțiunea de ${project.useRo}, alcătuită din ${modules} din lemn, cu dimensiunile exterioare în plan de ${dims}, regim de înălțime parter, cu ${ROOF_FORM_RO}.`,
        `Suprafața construită este de ${roNum(project.builtAreaM2)} m², iar suprafața utilă de ${roNum(project.usableAreaM2)} m². Înălțimea maximă, măsurată de la teren, este de ${roNum(project.totalHeightM)} m; înălțimea liberă interioară este de ${roNum(project.clearHeightM)} m.`,
        heightStackRo(project),
        ...(lowWarning ? [lowWarning] : []),
        entranceRo(project),
        `Anexa se amplasează pe aceeași parcelă cu locuința unifamilială existentă${site.distanceToHouseM !== undefined ? `, la ${roNum(site.distanceToHouseM)} m de aceasta` : ""}${site.distanceToBoundaryM !== undefined ? ` și la cel puțin ${roNum(site.distanceToBoundaryM)} m de limitele de proprietate` : ""}. Distanțele față de vecini respectă Codul civil (art. 612 și următoarele) și regulamentul local de urbanism (planșa A-00, plan de situație).`,
      ],
    },
    {
      title: "3. Încadrarea în CATUC art. 299 alin. (2) lit. c)",
      paragraphs: [
        "Lucrarea se încadrează în categoria anexelor gospodărești care se pot executa fără nicio formalitate dacă sunt îndeplinite cumulativ condițiile de mai jos (verificate punct cu punct):",
      ],
      bullets: [
        ...items.map((i, n) => `${String.fromCharCode(97 + n)}) ${i.text.ro} — ${i.valueRo}: ${STATUS_RO[i.status]}.`),
        `Concluzie: ${verdict}`,
      ],
    },
    {
      title: "4. Soluția constructivă",
      paragraphs: [
        sunkProject(project) ? sunkInfrastructureRo(project) : `Infrastructură. ${FOUNDATION_TEXT[project.foundation]}`,
        "Suprastructură. Fiecare modul este o structură autoportantă din lemn de rășinoase clasa C24: casetă de pardoseală de 25 cm, pereți din cadre de lemn de 25 cm (montanți la max. 62,5 cm) contravântuiți cu plăci OSB și acoperiș plat din grinzi de lemn. Modulele se prind între ele și de reazeme numai mecanic (șuruburi, plăci și colțari metalici), astfel încât construcția este demontabilă și se poate muta.",
        "Ancorare la vânt. Modulul se ancorează de reazeme cu colțari metalici și, la nevoie, cu ancore de pământ înșurubate. Încărcările din zăpadă și vânt se verifică pentru zona amplasamentului (CR 1-1-3, CR 1-1-4) — de confirmat de inginer.",
        `Alcătuirea straturilor (orientativă, după documentația furnizorilor): ${MVP_BUILDUP_RO.wall}; ${MVP_BUILDUP_RO.floor}; ${MVP_BUILDUP_RO.roof}. Peretele este de tip „sandviș”: cadrul din lemn de 10 cm cu termoizolația la mijloc, un panou de față exterior (șipci + fibră de lemn, sub lambriu) și un panou interior subțire, cu finisajul.`,
      ],
    },
    ...(sunkProject(project) ? sunkSectionsRo() : []),
    {
      title: "5. Materiale și finisaje",
      paragraphs: [
        `Finisaj exterior: ${project.claddingRo}. Culori: ${project.colorRo}. Acoperiș: ${ROOF_FORM_RO}, la fel pentru toate înălțimile; hidroizolație cu membrană EPDM 1,14 mm, bordură din lemn cu șorț de tablă, jgheab pe latura de nord și burlan. Tâmplărie din lemn sau PVC cu geam termoizolant, cu ancadramente exterioare din lemn.${doorsLineRo(project.entranceDoorsRo)}`,
        `${INSULATION_LINE_RO} (vezi alcătuirea straturilor de la pct. 4 și secțiunea A-A).`,
        `Interior: ${project.timberLinedRo ? `pereți placați cu lambriu din lemn de 12,5 mm (${project.timberLinedRo.join(", ")}), în afara zonelor de duș și de plită sau sobă; în rest și la tavan, plăci de gips-fibră` : "placări din plăci de gips-fibră sau lambriu"}, pardoseală din parchet sau plăci vinilice pe OSB. Toate materialele au marcaj CE și declarație de performanță (Reg. UE 305/2011), care se păstrează în cartea tehnică.`,
        thermalNoteRo(project.usableAreaM2),
      ],
    },
    {
      title: "6. Instalații",
      paragraphs: [
        project.electrical
          ? "Instalația electrică (planșa IE-01): circuit separat din tabloul locuinței, protejat cu întrerupător automat diferențial (RCBO) C16 A / 30 mA, cablu 3×2,5 mm² în tub de protecție până la tabloul anexei TE-A; în TE-A, circuit de iluminat C10 A (cablu 3×1,5 mm²) și circuit de prize C16 A (cablu 3×2,5 mm²); prize cu împământare, întrerupător lângă ușă, iluminat interior LED și aplică exterioară IP44; conductorul de protecție legat la priza de pământ a locuinței. Se execută și se verifică numai de un electrician autorizat ANRE, care emite buletinul de verificare."
          : "Anexa nu are instalații.",
        "Anexa nu are instalații de apă, canalizare sau gaz. Apele pluviale de pe acoperiș se colectează cu jgheab și burlan și se descarcă pe terenul propriu.",
      ],
    },
    {
      title: "7. Execuție, recepție și cartea tehnică",
      paragraphs: [
        "La terminarea lucrărilor, recepția este obligatorie și se consemnează într-un proces-verbal semnat de beneficiar și de executant (art. 299 alin. 5). Procesul-verbal, împreună cu această documentație, se păstrează în cartea tehnică a construcției.",
        "Beneficiarul înscrie construcția și procesul-verbal de recepție în Registrul Național al Construcțiilor (art. 530 alin. 9); până la funcționarea registrului, o copie a procesului-verbal se transmite Inspectoratului de Stat în Construcții.",
      ],
    },
    {
      title: "8. Mențiuni",
      paragraphs: [
        "Documentul este o ciornă generată automat și trebuie verificat de un arhitect înainte de folosire. Nu este aviz juridic. Încadrarea finală o stabilește primăria (certificatul de urbanism sau răspunsul la cererea de încadrare).",
        "Beneficiarul răspunde de respectarea condițiilor de mai sus, în solidar cu proiectanții și executanții (art. 299 alin. 4). Lucrările executate fără notificarea sau autorizația necesară se sancționează conform art. 357.",
      ],
    },
  ];
}
