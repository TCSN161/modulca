/**
 * 5.32 — P4 stage 2: the avize / acorduri (and the studies and proofs the
 * DTAC needs), as data. The urbanism certificate (CU) decides the final list
 * (CATUC art. 257 (3), art. 262 (1) e)–g)); here each item says, from the
 * site (B) and the project (C), whether it is required, likely, only if the
 * CU asks, or not needed — and what the client brings. Sources: CATUC
 * Anexa 2 (pct. 1.2, 1.5, 1.6.3), PermitTracker AC steps
 * (design/permits/routeSteps/permit.ts), spec P0–P4 §2 "Etapa 2".
 * Titles in RO / EN / NL for the UI; the details are Romanian (the PDF).
 * Draft — the architect checks the list against the CU.
 */
import type { LocalText, PackageInputs } from "./types";

/** required = always for this case · likely = usual in this case · if-cu = only if the CU lists it · no = not needed. */
export type AvizNeed = "required" | "likely" | "if-cu" | "no";
export type AvizGroup = "utilities" | "authorities" | "studies";

export interface AvizItem {
  id: string;
  group: AvizGroup;
  title: LocalText;
  /** Who issues it (Romanian). */
  authorityRo: string;
  /** When it is needed (Romanian, general rule). */
  whenRo: string;
  /** What the client provides (Romanian). */
  clientRo: string;
  need: (inp: PackageInputs) => AvizNeed;
  /** Why this need for this project (Romanian). */
  whyRo: (inp: PackageInputs) => string;
}

export const AVIZ_NEED_RO: Record<AvizNeed, string> = {
  required: "necesar",
  likely: "probabil (de obicei cerut)",
  "if-cu": "doar dacă îl cere CU",
  no: "nu e cazul",
};
export const AVIZ_NEED_UI: Record<AvizNeed, LocalText> = {
  required: { ro: "Necesar", en: "Required", nl: "Vereist" },
  likely: { ro: "Probabil", en: "Likely", nl: "Waarschijnlijk" },
  "if-cu": { ro: "Doar dacă îl cere CU", en: "Only if the certificate asks", nl: "Alleen als het attest het vraagt" },
  no: { ro: "Nu e cazul", en: "Not needed", nl: "Niet nodig" },
};
export const AVIZ_GROUP_RO: Record<AvizGroup, string> = {
  utilities: "A. Avize de utilități (operatorii de rețele)",
  authorities: "B. Avize și acorduri ale autorităților",
  studies: "C. Studii și dovezi cerute de DTAC (nu sunt avize, dar fără ele dosarul nu e complet)",
};

const BASE_DOCS = "copie după CU, extras CF, plan de încadrare și plan de situație (din pachet), memoriu tehnic (din pachet), cererea operatorului semnată, taxa operatorului";
const urban = (inp: PackageInputs) => inp.site.rural === "no";

export const AVIZE: AvizItem[] = [
  // ── A. utilities ──
  {
    id: "energie", group: "utilities",
    title: { ro: "Aviz de amplasament — energie electrică", en: "Site approval — electricity network", nl: "Locatieadvies — elektriciteitsnet" },
    authorityRo: "operatorul de distribuție a energiei electrice din zonă",
    whenRo: "Când CU îl cere (aproape mereu în oraș): confirmă că lucrarea nu afectează rețelele existente. Racordul anexei din tabloul locuinței nu cere branșament nou.",
    clientRo: `${BASE_DOCS}; dacă anexa cere putere în plus: ultima factură și puterea aprobată a locuinței.`,
    need: (inp) => (urban(inp) || inp.project.electrical ? "likely" : "if-cu"),
    whyRo: (inp) => (inp.project.electrical ? "anexa are instalație electrică (racord din tabloul locuinței, planșa IE-01)" : "anexa nu are instalație electrică; avizul doar pentru rețelele existente"),
  },
  {
    id: "apa-canal", group: "utilities",
    title: { ro: "Aviz de amplasament — apă și canalizare", en: "Site approval — water and sewer", nl: "Locatieadvies — water en riolering" },
    authorityRo: "operatorul regional de apă-canal",
    whenRo: "Când CU îl cere: rețele publice în zonă sau pe parcelă. Anexa fără apă nu cere branșament.",
    clientRo: BASE_DOCS,
    need: (inp) => (urban(inp) ? "likely" : "if-cu"),
    whyRo: () => "anexa nu are instalații sanitare; avizul confirmă doar că nu sunt afectate rețelele",
  },
  {
    id: "gaz", group: "utilities",
    title: { ro: "Aviz de amplasament — gaze naturale", en: "Site approval — gas network", nl: "Locatieadvies — gasnet" },
    authorityRo: "operatorul de distribuție a gazelor naturale",
    whenRo: "Când CU îl cere (rețea de gaz pe stradă sau pe parcelă). Anexa nu se racordează la gaz.",
    clientRo: BASE_DOCS,
    need: () => "if-cu",
    whyRo: () => "fără instalație de gaz în anexă",
  },
  {
    id: "telecom", group: "utilities",
    title: { ro: "Aviz de amplasament — telecomunicații", en: "Site approval — telecom networks", nl: "Locatieadvies — telecomnetten" },
    authorityRo: "operatorii de telecomunicații din zonă",
    whenRo: "Când CU îl cere (cabluri subterane în zonă).",
    clientRo: BASE_DOCS,
    need: () => "if-cu",
    whyRo: () => "fără racord de telecomunicații propus",
  },
  {
    id: "salubritate", group: "utilities",
    title: { ro: "Acord / contract de salubritate", en: "Waste collection agreement", nl: "Overeenkomst afvalinzameling" },
    authorityRo: "operatorul de salubritate al localității",
    whenRo: "De obicei în oraș: dovada contractului pentru deșeurile din execuție și din exploatare.",
    clientRo: "contractul de salubritate al locuinței (copie) sau cererea către operator; CU.",
    need: (inp) => (urban(inp) ? "likely" : "if-cu"),
    whyRo: (inp) => (urban(inp) ? "localitate urbană" : "în rural, doar dacă CU îl cere"),
  },
  // ── B. authorities ──
  {
    id: "mediu", group: "authorities",
    title: { ro: "Mediu — punctul de vedere / decizia APM", en: "Environment — EPA decision", nl: "Milieu — besluit milieuagentschap" },
    authorityRo: "Agenția pentru Protecția Mediului a județului (APM)",
    whenRo: "CU trimite aproape mereu la APM: beneficiarul depune notificarea, APM dă punctul de vedere sau decizia etapei de evaluare inițială (art. 262 alin. 1 lit. f).",
    clientRo: "notificarea APM (formularul agenției), copie CU, memoriul tehnic și planurile din pachet, dovada anunțului public dacă APM îl cere, taxa APM.",
    need: () => "required",
    whyRo: () => "pas obișnuit după CU; pentru o anexă mică se așteaptă clasarea notificării",
  },
  {
    id: "dsp", group: "authorities",
    title: { ro: "Sănătate publică — DSP", en: "Public health — DSP", nl: "Volksgezondheid — DSP" },
    authorityRo: "Direcția de Sănătate Publică județeană (DSP)",
    whenRo: "La funcțiuni cu public, locuire sau activități cu risc pentru sănătate; la o anexă personală, doar dacă CU îl cere.",
    clientRo: "cererea DSP, copie CU, memoriul tehnic, planul de situație, taxa DSP.",
    need: (inp) => (inp.project.annexKind && /guest|studio-rent|commercial/.test(inp.project.annexKind) ? "likely" : "if-cu"),
    whyRo: (inp) => `funcțiunea: ${inp.project.useRo}`,
  },
  {
    id: "isu", group: "authorities",
    title: { ro: "Securitate la incendiu — ISU", en: "Fire safety — ISU", nl: "Brandveiligheid — ISU" },
    authorityRo: "Inspectoratul pentru Situații de Urgență județean (ISU)",
    whenRo: "Doar dacă CU îl cere; o anexă parter mică nu e de regulă în lista HG 571/2016, dar nu presupuneți scutirea.",
    clientRo: "scenariul de securitate la incendiu (dacă se cere, de un specialist atestat), cererea ISU, planurile din pachet.",
    need: () => "if-cu",
    whyRo: () => "anexă parter, o încăpere pe modul, evacuare directă în exterior",
  },
  {
    id: "cultura", group: "authorities",
    title: { ro: "Cultură — avizul Direcției Județene pentru Cultură", en: "Culture — heritage approval", nl: "Cultuur — erfgoedadvies" },
    authorityRo: "Direcția Județeană pentru Cultură (DJC) / Ministerul Culturii",
    whenRo: "Obligatoriu în zonele construite protejate și în zonele de protecție a monumentelor istorice.",
    clientRo: "documentația pentru avizul de cultură (de regulă cu studiu istoric / fotografii ale frontului stradal, întocmite de arhitect), copie CU, extras CF, taxa.",
    need: (inp) => (inp.site.protectedArea === "yes" ? "required" : inp.site.protectedArea === "unknown" ? "if-cu" : "no"),
    whyRo: (inp) => (inp.site.protectedArea === "yes" ? "terenul este în zonă protejată" : inp.site.protectedArea === "unknown" ? "zona protejată nu e confirmată: CU decide" : "terenul nu este în zonă protejată"),
  },
  {
    id: "trafic", group: "authorities",
    title: { ro: "Drumuri și trafic — administratorul drumului și poliția rutieră", en: "Roads and traffic — road manager and traffic police", nl: "Wegen en verkeer — wegbeheerder en verkeerspolitie" },
    authorityRo: "administratorul drumului (CNAIR / consiliul județean) și poliția rutieră",
    whenRo: "Când accesul se face direct din drum județean sau național, ori lucrarea ocupă domeniul public în execuție.",
    clientRo: "cererea către administrator, planul de situație cu accesul, copie CU; pentru ocuparea temporară a drumului: graficul de execuție.",
    need: (inp) => (inp.site.roadAccess === "county-national" ? "required" : inp.site.roadAccess === "local" ? "no" : "if-cu"),
    whyRo: (inp) => (inp.site.roadAccess === "county-national" ? "acces din drum județean / național" : inp.site.roadAccess === "local" ? "acces din stradă locală, prin accesul existent" : "tipul drumului de acces nu e declarat"),
  },
  // ── C. studies and proofs ──
  {
    id: "topo", group: "studies",
    title: { ro: "Ridicare topografică în Stereo 70, vizată OCPI", en: "Topographic survey (Stereo 70), OCPI-endorsed", nl: "Topografische opmeting (Stereo 70), door OCPI geviseerd" },
    authorityRo: "topograf autorizat ANCPI; recepția / vizarea la OCPI",
    whenRo: "Anexa 2 pct. 1.2–1.3: planurile de situație existent și propus se fac pe ridicarea topo vizată OCPI, cu minimum două fotografii.",
    clientRo: "acces pe teren pentru topograf, extras CF, documentația cadastrală existentă.",
    need: () => "required",
    whyRo: () => "planșele U-02 / A-00 din pachet sunt pe planul cadastral; arhitectul le trece pe ridicarea topo",
  },
  {
    id: "geo", group: "studies",
    title: { ro: "Documentație geotehnică verificată (Af)", en: "Checked geotechnical study", nl: "Getoetst geotechnisch rapport" },
    authorityRo: "inginer geotehnician; verificator atestat Af",
    whenRo: "Anexa 2 pct. 1.6.3: documentația geotehnică verificată face parte din DTAC.",
    clientRo: "acces pe teren pentru foraje / penetrări; planul de situație.",
    need: () => "required",
    whyRo: (inp) => (inp.project.foundation === "concrete" ? "radier din beton: necesar pentru dimensionare" : "piloți / reazeme: inginerul confirmă capacitatea terenului"),
  },
  {
    id: "oar", group: "studies",
    title: { ro: "Dovada luării în evidență a proiectului la OAR", en: "Architects' Order registration proof", nl: "Registratiebewijs architectenorde" },
    authorityRo: "Ordinul Arhitecților din România — filiala teritorială",
    whenRo: "Obligatorie la dosarul de autorizare pentru clădiri (art. 258, art. 262).",
    clientRo: "nimic: o obține arhitectul; beneficiarul plătește taxa de timbru de arhitectură, dacă e cazul.",
    need: () => "required",
    whyRo: () => "proiect de arhitectură semnat de arhitect cu drept de semnătură",
  },
  {
    id: "verificare", group: "studies",
    title: { ro: "Verificarea tehnică a proiectului (verificatori atestați)", en: "Technical check by certified checkers", nl: "Technische toetsing door erkende toetsers" },
    authorityRo: "verificatori de proiecte atestați MDLPA, pe cerințe",
    whenRo: "Pe cerințele stabilite de proiectant după categoria de importanță (de regulă A1 rezistență pentru structură; de confirmat la o anexă mică).",
    clientRo: "nimic: îi contractează proiectantul; costul intră în onorariu.",
    need: () => "likely",
    whyRo: () => "de confirmat de arhitect / inginer pentru categoria de importanță D sau C",
  },
];

export interface AvizRow { item: AvizItem; need: AvizNeed; whyRo: string }

/** The avize of this project, in list order, with the need from the site and the project. */
export function avizeFor(inp: PackageInputs): AvizRow[] {
  return AVIZE.map((item) => ({ item, need: item.need(inp), whyRo: item.whyRo(inp) }));
}

export const AVIZE_NOTES_RO = [
  "Lista finală o dă certificatul de urbanism (CU). Ordinea: CU → avizele de mai jos, cerute în paralel → DTAC cu avizele atașate → cererea de autorizare F_A_01.",
  "Unde există Comisia de acord unic (art. 296 alin. 1 lit. c), avizele se pot cere printr-un singur dosar depus la primărie.",
  "Fiecare aviz are taxa lui, stabilită de emitent; termenele sunt cele ale emitentului (de obicei 15–30 de zile).",
];
