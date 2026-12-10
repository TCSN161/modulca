/**
 * After the works: model proces-verbal de recepție la terminarea lucrărilor
 * (art. 299 (5): beneficiar + constructor), the carte tehnică cover and
 * contents (art. 530 (1)–(2): proiectare, execuție, recepție, exploatare),
 * and the guide for the Registrul Național al Construcțiilor (art. 530 (9),
 * art. 299 (5); ISC copy until the registry works, by analogy with
 * art. 298 (6)). Romanian text, pure data. Draft, not legal advice.
 */
import { roNum } from "./conformity";
import { documentsFor } from "./documents";
import type { TextSection } from "./memoriu";
import { sheetsFor } from "./projectData";
import { sunkProject } from "./sunkText";
import type { PackageInputs } from "./types";

// ── Proces-verbal de recepție ────────────────────────────────────────────

export interface PvCheck { text: string }

/** Points the parties check on site (each: da / nu / observații). */
export function pvChecks(inp: PackageInputs): PvCheck[] {
  const p = inp.project;
  return [
    { text: `Lucrarea este executată conform documentației (planșele A-01 … ${sunkProject(p) ? "A-07" : "A-06"} și memoriul tehnic).` },
    ...(sunkProject(p) ? [
      { text: "Modul jos îngropat: cuva are geotextil, piatră spartă și pietriș pe toată suprafața; drenul are ieșire (puț de infiltrare sau aer liber) și apa turnată de probă s-a scurs." },
      { text: "Sub casetă rămân ≈ 15 cm ventilați deasupra pietrișului; fusta perforată, șorțul cu lacrimar, tabla sub prag și grătarul de la ușă sunt montate." },
    ] : []),
    { text: `Amplasarea respectă distanțele din documentație față de limitele de proprietate și față de casă.` },
    { text: `Suprafața construită (${roNum(p.builtAreaM2)} m²) și înălțimea maximă de la teren (${roNum(p.totalHeightM)} m) corespund documentației.` },
    { text: p.foundation === "concrete" ? "Fundația este executată conform proiectului și procesului-verbal de lucrări ascunse." : "Reazemele sunt fără fundație turnată, iar construcția rămâne demontabilă (prinderi mecanice)." },
    { text: "Materialele puse în operă au marcaj CE și declarații de performanță, predate beneficiarului." },
    { text: "Acoperișul, jgheabul și burlanul sunt etanșe; apa se descarcă pe terenul propriu." },
    ...(p.electrical ? [{ text: "Instalația electrică are buletin de verificare de la un electrician autorizat ANRE." }] : []),
    { text: "Terenul din jur este curățat și readus la starea inițială." },
  ];
}

export function pvIntro(inp: PackageInputs): string[] {
  const { client, project } = inp;
  return [
    `Obiectivul: ${project.projectTitle} — ${project.useRo}, ${roNum(project.builtAreaM2)} m² construiți, proiect nr. ${project.projectNo}.`,
    `Amplasament: ${client.plotAddress}${client.cadastralNo ? `, nr. cadastral ${client.cadastralNo}` : ""}.`,
    `Beneficiar: ${client.fullName}.`,
    "Constructor / executant: ……………………………………………… (denumire, CUI, reprezentant).",
    "Contract nr. …………… din ……………… · Lucrările au început la ……………… și s-au terminat la ………………",
    "Lucrare executată fără nicio formalitate, conform CATUC art. 299 alin. (2) lit. c); recepția la terminarea lucrărilor este obligatorie și se face potrivit contractului dintre beneficiar și constructor (art. 299 alin. 5).",
  ];
}

export const PV_CLOSING = [
  "Remedieri necesare (ce, cine, până când): …………………………………………………………………………………………………………",
  "Concluzia: recepția se ADMITE / se ADMITE CU OBIECȚII / se RESPINGE (se taie ce nu corespunde).",
  "Procesul-verbal se întocmește în două exemplare, câte unul pentru fiecare parte. Beneficiarul îl înscrie, împreună cu documentația, în cartea tehnică și în Registrul Național al Construcțiilor (art. 299 alin. 5).",
];

// ── Cartea tehnică ───────────────────────────────────────────────────────

/** Who adds the piece: this package, the constructor, or the beneficiary. */
export type CtSource = "pachet" | "constructor" | "beneficiar";
export const CT_SOURCE_RO: Record<CtSource, string> = {
  pachet: "inclus în acest pachet",
  constructor: "se adaugă de constructor",
  beneficiar: "se adaugă de beneficiar",
};
export interface CtItem { title: string; source: CtSource }
export interface CtChapter { title: string; items: CtItem[] }

export function carteTehnica(inp: PackageInputs): CtChapter[] {
  const ready = (id: string) => documentsFor(inp.level, inp.project.foundation).some((d) => d.id === id && d.status === "ready");
  const pk = (title: string): CtItem => ({ title, source: "pachet" });
  const proiectare: CtItem[] = [
    pk("Borderou"),
    pk("Memoriu tehnic simplificat"),
    pk("Fișa de conformitate art. 299 (semnată de beneficiar)"),
    ...sheetsFor(inp.level, 50, { sunk: sunkProject(inp.project), electrical: inp.project.electrical }).map((s) => pk(`Planșa ${s.number} — ${s.titleRo}`)),
    ...(ready("cerere-art295-9") ? [pk("Cererea de încadrare art. 295 alin. (9)"), { title: "Răspunsul scris al primăriei la cererea de încadrare", source: "beneficiar" as const }] : []),
  ];
  return [
    { title: "A. Documentația privind proiectarea (art. 530 alin. 2 lit. a)", items: proiectare },
    {
      title: "B. Documentația privind execuția",
      items: [
        pk("Listă de materiale"),
        { title: "Declarațiile de performanță și fișele tehnice ale materialelor puse în operă", source: "constructor" },
        pk("Instrucțiuni de montaj"),
        { title: "Fotografii pe etape și procese-verbale de lucrări ascunse (reazeme, prinderi)", source: "constructor" },
        ...(inp.project.electrical ? [{ title: "Buletinul de verificare a instalației electrice (electrician ANRE)", source: "constructor" as const }] : []),
      ],
    },
    {
      title: "C. Documentația privind recepția",
      items: [
        pk("Model proces-verbal de recepție la terminarea lucrărilor"),
        { title: "Procesul-verbal de recepție semnat (beneficiar + constructor)", source: "beneficiar" },
        { title: "Dovada înscrierii în Registrul Național al Construcțiilor / a transmiterii copiei la ISC", source: "beneficiar" },
      ],
    },
    {
      title: "D. Exploatare, întreținere, urmărire în timp, postutilizare (art. 530 alin. 2 lit. b)",
      items: [
        pk("Instrucțiuni de exploatare și întreținere (manualul de utilizare)"),
        { title: "Jurnalul de urmărire a comportării în exploatare și al intervențiilor", source: "beneficiar" },
        pk("Ghid: înscrierea în Registrul Național al Construcțiilor"),
      ],
    },
  ];
}

export const CT_NOTES = [
  "Cartea tehnică cuprinde documentația privind proiectarea, execuția, recepția și exploatarea, întreținerea, urmărirea comportării în exploatare, intervențiile în timp și postutilizarea (art. 530 alin. 1). Se întocmește prin grija dezvoltatorului și se predă beneficiarului (art. 530 alin. 2).",
  "Proprietarul o păstrează și o completează la zi (art. 530 alin. 4); la înstrăinare se predă noului proprietar, în format fizic și digital (art. 530 alin. 8). Formatul digital se înregistrează în Registrul Național al Construcțiilor prin grija beneficiarului (art. 530 alin. 9).",
];

// ── Ghid Registrul Național al Construcțiilor ────────────────────────────

export function ghidRnc(inp: PackageInputs): TextSection[] {
  const county = inp.client.county ? `județul ${inp.client.county}` : "județul ……………";
  return [
    {
      title: "Ce trebuie făcut și de cine",
      paragraphs: [
        "După recepție, beneficiarul înscrie în Registrul Național al Construcțiilor procesul-verbal de recepție împreună cu proiectul de execuție (art. 299 alin. 5) și cartea tehnică în format digital (art. 530 alin. 9). Obligația este a beneficiarului; constructorul și ModulCA pot ajuta cu documentele.",
      ],
    },
    {
      title: "Pașii",
      paragraphs: [],
      bullets: [
        "1. Semnați procesul-verbal de recepție cu constructorul (două exemplare).",
        "2. Completați cartea tehnică după cuprinsul din pachet: adăugați declarațiile de performanță, fotografiile, buletinul electric și procesul-verbal semnat.",
        "3. Scanați tot în format PDF (un fișier pe capitol: A proiectare, B execuție, C recepție, D exploatare).",
        "4. Încărcați documentele în Registrul Național al Construcțiilor, în sistemul informatic al ministerului de resort (procedura de acces se confirmă când registrul funcționează).",
        "5. Păstrați confirmarea înregistrării în capitolul C al cărții tehnice.",
      ],
    },
    {
      title: "Până când registrul funcționează",
      paragraphs: [
        `Legea prevede, la lucrările făcute pe bază de notificare, că până la operaționalizarea registrului o copie a procesului-verbal de recepție se transmite fizic sau prin e-mail la ISC (art. 298 alin. 6). Pentru anexa fără formalități recomandăm același lucru, ca dovadă: trimiteți copia procesului-verbal la Inspectoratul Județean în Construcții din ${county} și păstrați confirmarea de primire.`,
      ],
    },
    {
      title: "Model de adresă către ISC",
      paragraphs: [
        `Către: Inspectoratul Județean în Construcții ${county}`,
        `Subsemnatul(a) ${inp.client.fullName}, în calitate de beneficiar, vă transmit alăturat copia procesului-verbal de recepție la terminarea lucrărilor nr. …… din ……………, pentru ${inp.project.useRo} (anexă gospodărească executată fără formalități, CATUC art. 299 alin. 2 lit. c), amplasată în ${inp.client.plotAddress}, până la operaționalizarea Registrului Național al Construcțiilor.`,
        "Data: ……………… · Semnătura: ………………………… · Telefon / e-mail: …………………………",
      ],
    },
  ];
}
