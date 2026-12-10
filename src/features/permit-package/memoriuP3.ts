/**
 * 5.31 — memoriu-sinteză arhitectură for package P3 (annex by notification),
 * after the structure of CATUC Anexa 3 pct. 7 (Ordinul 975 defines no content
 * for the "proiect tehnic cu conținut simplificat", so we follow the
 * simplified PAC — spec §2 "propunere prudentă"): function, plot area from
 * the land book, built / developed / usable areas, POT and CUT existing /
 * proposed, heights, structure, finishes, installations, fire, energy,
 * quality requirements, utilities and waste, execution and reception.
 * Reuses the P2 memoriu sections for the superstructure, finishes and
 * installations (one text source). Draft: signed by the architect (TNA) and
 * the structural engineer only after their review.
 */
import { checkArt294, ELIGIBILITY_294_RO, FOUNDATION_294_RO } from "./conformity294";
import { eligibility, roNum } from "./conformity";
import { ROOF_FORM_RO } from "./drawings/layers";
import { entranceRo, heightStackRo, memoriuP2, STATUS_RO, thermalNoteRo, type TextSection } from "./memoriu";
import { lowHeightWarningRo } from "./lowHeight";
import { roDate } from "./projectData";
import { FIRM, PHASE_RO } from "./titleBlock";
import { siteChecks, siteLayoutFor } from "./sitePlan";
import type { PackageInputs } from "./types";

export interface AreaBalance {
  plotM2?: number;
  houseScM2?: number;
  otherAnnexesM2?: number;
  annexScM2: number;
  annexSdM2: number;
  annexSuM2: number;
  potExisting?: number;
  potProposed?: number;
  cutExisting?: number;
  cutProposed?: number;
}

/**
 * Areas and POT / CUT. The house counts as ground floor only (Sd = Sc) unless
 * the architect corrects it: the app does not know the house's floors.
 */
export function areaBalance(inp: Pick<PackageInputs, "client" | "site" | "project" | "sitePlan">): AreaBalance {
  const p = inp.project;
  const h = inp.sitePlan?.house;
  const plot = inp.client.plotAreaM2 ?? (inp.sitePlan?.plot ? siteChecks(siteLayoutFor(inp)).plotAreaM2 : undefined);
  const house = h ? h.w * h.d : undefined;
  const others = inp.site.otherAnnexesM2;
  const b: AreaBalance = { plotM2: plot, houseScM2: house, otherAnnexesM2: others, annexScM2: p.builtAreaM2, annexSdM2: p.builtAreaM2, annexSuM2: p.usableAreaM2 };
  if (plot && house !== undefined && others !== undefined) {
    const existing = house + others;
    b.potExisting = (existing / plot) * 100;
    b.potProposed = ((existing + p.builtAreaM2) / plot) * 100;
    b.cutExisting = existing / plot;
    b.cutProposed = (existing + p.builtAreaM2) / plot;
  }
  return b;
}

const m2 = (v?: number) => (v === undefined ? "……… m²" : `${roNum(v)} m²`);
const pct = (v?: number) => (v === undefined ? "……… %" : `${roNum(v)} %`);
const cut = (v?: number) => (v === undefined ? "………" : roNum(v, 3));

const P3_FOUNDATION_TEXT: Record<PackageInputs["project"]["foundation"], string> = {
  pads: "Infrastructură — varianta (a): reazeme reglabile (oțel zincat sau plastic tehnic) pe plăcuțe EPDM / DPC și pat de pietriș compactat de 10 cm, fără beton turnat; se ridică la demontare.",
  "screw-piles": "Infrastructură — varianta (b), recomandată pentru P3: piloți metalici înșurubați Ø76 mm, zincați, cu placă de capăt 15 × 15 cm, L ≈ 1,0–1,5 m după teren, câte unul sub fiecare reazem al casetei (planșa A-02). Nu se toarnă beton; piloții se scot prin deșurubare la demontare. Adâncimea de înșurubare și capacitatea portantă se stabilesc de inginerul structurist (după testul de înșurubare al furnizorului).",
  concrete: "Infrastructură — varianta (c): radier din beton armat C20/25 de 15 cm pe pat de pietriș compactat de 15 cm și folie, depășind conturul cu 10 cm (planșa A-02). ATENȚIE: grosimea, armarea și adâncimea de fundare sunt orientative și se dimensionează și se semnează numai de inginerul structurist, după zona de zăpadă / vânt, adâncimea de îngheț și natura terenului.",
};

export function memoriuP3(inp: PackageInputs): TextSection[] {
  const { client, site, project } = inp;
  const items = checkArt294(inp);
  const b = areaBalance(inp);
  const p2 = memoriuP2(inp);
  const sec = (n: string) => p2.find((s) => s.title.startsWith(`${n}.`))!;
  const structure = sec("4");
  const finishes = sec("5");
  const installs = sec("6");
  const modules = project.moduleCount === 1 ? "un modul prefabricat" : `${project.moduleCount} module prefabricate`;
  const lowWarning = lowHeightWarningRo(project);

  return [
    {
      title: "1. Date generale",
      paragraphs: [],
      bullets: [
        `Denumirea lucrării: ${project.projectTitle}`,
        `Amplasament: ${client.plotAddress}`,
        `Beneficiar: ${client.fullName}`,
        `Proiectant general: arhitect cu drept de semnătură (TNA) — conform listei proiectanților; structură: inginer constructor (art. 295 alin. 4). Documentație întocmită cu ${FIRM.name}.`,
        `Faza: ${PHASE_RO[inp.level]} · Proiect nr. ${project.projectNo} · Data: ${roDate(project.date)}`,
      ],
    },
    {
      title: "2. Încadrarea în regimul de autorizare",
      paragraphs: [
        "Lucrarea se execută pe bază de notificare, conform CATUC (Legea nr. 169/2026) art. 294 alin. (2) lit. a) pct. (i): construcție nouă exterioară locuinței unifamiliale, în intravilanul unei localități rurale, cu suprafața cumulată de cel mult 50 m², în afara zonelor protejate și a localităților rurale din zonele metropolitane. Condițiile, punct cu punct:",
      ],
      bullets: [
        ...items.map((i, n) => `${String.fromCharCode(97 + n)}) ${i.text.ro} — ${i.valueRo}: ${STATUS_RO[i.status]}.`),
        `Concluzie: ${ELIGIBILITY_294_RO[eligibility(items)]}`,
      ],
    },
    {
      title: "3. Date privind amplasamentul",
      paragraphs: [
        `Terenul are suprafața de ${m2(b.plotM2)} (din extrasul de carte funciară nr. ${client.landBookNo ?? "………"}, nr. cadastral ${client.cadastralNo ?? "………"}), este situat în intravilan (${site.intravilan === "yes" ? "da" : "de confirmat"}), ${site.utr ? `UTR / reglementare: ${site.utr}` : "UTR și reglementările PUG: de completat de arhitect"}. Pe teren există locuința unifamilială${b.houseScM2 !== undefined ? ` (Sc ≈ ${m2(b.houseScM2)})` : ""} și ${b.otherAnnexesM2 ? `anexe cu Sc = ${m2(b.otherAnnexesM2)}` : "nicio altă anexă declarată"}.`,
        `Anexa se amplasează conform planului de situație propus (planșa A-00)${site.distanceToBoundaryM !== undefined ? `, la cel puțin ${roNum(site.distanceToBoundaryM)} m de limitele de proprietate` : ""}${site.distanceToHouseM !== undefined ? ` și la ${roNum(site.distanceToHouseM)} m de locuință` : ""}. Accesul se face din accesul existent al parcelei; nu se modifică împrejmuirea, accesele sau sistematizarea verticală. Plan de încadrare în zonă: planșa U-01; situația existentă: planșa U-02.`,
      ],
    },
    {
      title: "4. Funcțiunea și bilanțul suprafețelor",
      paragraphs: [`Funcțiunea: anexă gospodărească — ${project.useRo}, alcătuită din ${modules} din lemn, regim de înălțime parter.`],
      bullets: [
        `Suprafața construită (Sc) anexă: ${m2(b.annexScM2)} · suprafața desfășurată (Sd): ${m2(b.annexSdM2)} · suprafața utilă (Su): ${m2(b.annexSuM2)}`,
        `Construcții existente pe teren (Sc): locuință ${m2(b.houseScM2)} + anexe ${m2(b.otherAnnexesM2)}`,
        `POT existent: ${pct(b.potExisting)} · POT propus: ${pct(b.potProposed)}`,
        `CUT existent: ${cut(b.cutExisting)} · CUT propus: ${cut(b.cutProposed)}`,
        "Locuința se socotește cu parter (Sd = Sc) până la corectarea de către arhitect; valorile maxime admise de PUG / RLU se trec de arhitect.",
      ],
    },
    {
      title: "5. Regim de înălțime și cote",
      paragraphs: [
        `Înălțimea maximă de la terenul natural: ${roNum(project.totalHeightM)} m; înălțimea liberă interioară: ${roNum(project.clearHeightM)} m; ${ROOF_FORM_RO}.`,
        heightStackRo(project),
        entranceRo(project),
        ...(lowWarning ? [lowWarning] : []),
      ],
    },
    {
      title: "6. Sistemul constructiv și structura",
      paragraphs: [
        P3_FOUNDATION_TEXT[project.foundation],
        ...structure.paragraphs.slice(1),
        "Încărcările din zăpadă (CR 1-1-3) și vânt (CR 1-1-4) pe zona amplasamentului, ancorarea la vânt și prinderile modul–fundație se verifică și se semnează de inginerul structurist (memoriul de structură se predă de inginer).",
      ],
    },
    { title: "7. Finisaje și materiale", paragraphs: finishes.paragraphs.filter((t) => !t.startsWith("Performanța termică")) },
    { title: "8. Instalații și utilități", paragraphs: installs.paragraphs },
    {
      title: "9. Securitatea la incendiu",
      paragraphs: [
        "Anexă parter, cu o singură încăpere pe modul, structură din lemn (clasa de reacție la foc a lemnului D-s2,d0), fără instalații de gaz sau de încălzire cu flacără deschisă. Evacuarea se face direct în exterior prin ușa de intrare.",
        "Distanța față de locuință și față de construcțiile vecine se verifică de arhitect după normativul de siguranță la foc (P 118) și după PUG; se recomandă un stingător portabil de 6 kg lângă ușă.",
      ],
    },
    {
      title: "10. Performanța energetică",
      paragraphs: [thermalNoteRo(project.usableAreaM2), "Anexa nu se încălzește permanent din surse fosile; încălzirea, dacă există, este electrică, cu termostat."],
    },
    {
      title: "11. Exigențe de calitate (Legea 10/1995)",
      paragraphs: [],
      bullets: [
        "Rezistență mecanică și stabilitate — structură din lemn C24, prinderi mecanice, fundație conform variantei alese; verificare de inginer.",
        "Securitate la incendiu — vezi pct. 9.",
        "Igienă, sănătate și mediu — materiale cu marcaj CE, ventilare naturală prin ferestre; apele pluviale pe terenul propriu.",
        "Siguranță și accesibilitate în exploatare — treaptă de intrare, balustradă dacă diferența de nivel o cere; instalație electrică verificată ANRE.",
        "Protecție împotriva zgomotului — funcțiune liniștită (fără surse de zgomot).",
        "Economie de energie și izolare termică — vezi pct. 10.",
        "Utilizare sustenabilă a resurselor — lemn, construcție demontabilă și reutilizabilă.",
      ],
    },
    {
      title: "12. Colectarea deșeurilor",
      paragraphs: ["Deșeurile din execuție (ambalaje, resturi de lemn) se colectează selectiv și se predau operatorului de salubritate; în exploatare, deșeurile se colectează împreună cu cele ale locuinței."],
    },
    {
      title: "13. Procedura de notificare, execuția și recepția",
      paragraphs: [
        "Beneficiarul depune la primărie notificarea (formularul F-NOT_01) cu proiectul simplificat semnat, extrasul de carte funciară și dovada plății taxei. Dacă în 15 zile lucrătoare primăria nu cere clarificări, notificarea se consideră aprobată tacit; lucrările pot începe după încă 15 zile calendaristice (art. 296 — formularul F-NOT_02 are o formulare diferită; se aplică termenul mai lung). Dreptul de a executa lucrările se păstrează 3 ani.",
        "Pe toată durata execuției se afișează panoul de identificare (F=02, art. 298 alin. 5). La terminare, beneficiarul depune anunțul F-NOT_07 (data începerii, a finalizării și data propusă pentru recepție); recepția se face de executant, beneficiar și reprezentantul primăriei, iar procesul-verbal se înscrie în Registrul Național al Construcțiilor (până la funcționarea acestuia, o copie la ISC — art. 298 alin. 6).",
      ],
    },
    {
      title: "14. Mențiuni",
      paragraphs: [
        "Memoriul este o ciornă generată automat după datele proiectului și se semnează numai după verificarea de către arhitectul cu drept de semnătură și de inginerul structurist. Nu este aviz juridic. Valorile marcate „………” se completează de proiectanți sau de beneficiar.",
        `Fundația aleasă: ${FOUNDATION_294_RO[project.foundation]}.`,
      ],
    },
  ];
}
