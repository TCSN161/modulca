/**
 * 5.25 — skeleton catalog, P3-Casă (locuință parter ≤ 150 m² prin notificare),
 * P4 (autorizație de construire) and P5 (de definit).
 * Spec: docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md §2,
 * docs/MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md §2–§3.
 */
import { P3_ITEMS } from "./catalogP0P3";
import type { SampleItem, SampleLevel } from "./types";

const pick = (codes: string[]) => P3_ITEMS.filter((i) => codes.includes(i.code));
const byCode = (code: string) => P3_ITEMS.find((i) => i.code === code)!;

// ── P3-Casă ─────────────────────────────────────────────────────────────
const CASA_EXTRA: SampleItem[] = [
  { code: "F.1b", group: "Formulare", title: "F-NOT_01 cu punctul A.2 bifat (proiect individual / proiect-tip)",
    legal: "CATUC art. 294 (2) a) (ii)",
    contains: ["aceleași secțiuni ca la anexă, cu A.2 bifat", "trimitere la avizul arhitectului-șef de județ"], source: "A + B + C", signer: "beneficiarul", status: "de-construit" },
  { code: "W.3b", group: "Piese scrise", title: "Memoriu complet arhitectură",
    legal: "CATUC Anexa 3 pct. 7",
    contains: ["funcțiuni pe camere, suprafețe utile / construite / desfășurate, POT, CUT", "încadrarea în Ghidul OAR pentru specificul rural ❓", "performanța energetică ❓ (de verificat ce cere legea pentru locuință nouă)"],
    source: "C proiectul (2–5+ module) + A / B", signer: "arhitect (TNA)", status: "de-construit" },
  { code: "W.4b", group: "Piese scrise", title: "Memoriu structură cu calcul",
    contains: ["calculul structurii de lemn pe module alăturate", "fundația pe studiul geotehnic"], source: "C proiectul + studiul geotehnic (G.1)", signer: "inginer constructor", status: "de-construit" },
  { code: "W.5b", group: "Piese scrise", title: "Memorii instalații: sanitare, termice, electrice",
    contains: ["apă, canalizare, încălzire / ventilare, electrice"], source: "C proiectul (instalații — încă nu există în aplicație)", signer: "ingineri instalații", status: "de-construit" },
  { code: "D.13", group: "Piese desenate", title: "Proiect de împrejmuire",
    legal: "CATUC Anexa 3 pct. 1 f), 8 c)",
    contains: ["traseul gardului, porți, înălțimi, materiale"], source: "B parcela + alegerile clientului (de construit)", signer: "arhitect (TNA)", status: "de-construit" },
  { code: "D.14", group: "Piese desenate", title: "Plan branșamente și racorduri",
    legal: "CATUC Anexa 3 pct. 4",
    contains: ["apă, canal, electric, gaz de la rețea la casă"], source: "B rețelele existente", signer: "inginer instalații", status: "de-construit" },
  { code: "D.15", group: "Piese desenate", title: "Planuri instalații complete",
    contains: ["sanitare, termice, electrice pe fiecare modul"], source: "C proiectul", signer: "ingineri instalații", status: "de-construit" },
  { code: "G.1", group: "Studii", title: "Studiu geotehnic",
    contains: ["foraje / penetrări, presiunea admisibilă, adâncimea de fundare"], source: "geotehnician (comandat de client sau prin noi)", signer: "inginer geotehnician", status: "extern" },
  { code: "G.2", group: "Studii", title: "Studiu topografic",
    contains: ["ridicare topo în Stereo 70, cote teren, vecinătăți"], source: "topograf autorizat", signer: "topograf autorizat", status: "extern" },
  { code: "V.2", group: "Avize și acorduri", title: "Aviz arhitect-șef de județ",
    legal: "CATUC art. 294 (2) a) (ii)",
    contains: ["avizul pe proiectul individual / proiectul-tip"], source: "depunere la consiliul județean", signer: "arhitectul-șef de județ", status: "extern" },
  { code: "V.3", group: "Avize și acorduri", title: "Avize de rețea (apă, canal, electric, gaz) ❓",
    contains: ["formularul nu le cere; furnizorii le cer la branșare"], source: "furnizorii de utilități", signer: "—", status: "extern" },
  { code: "C.6", group: "Acte de la client", title: "Acces la teren pentru topo și geo + preferințe",
    contains: ["camere dorite, buget, programul familiei"], source: "dosarul clientului (de extins)", signer: "—", status: "de-construit" },
];

export const LEVEL_P3_CASA: SampleLevel = {
  id: "P3-CASA",
  fileName: "P3-casa-150mp-notificare-SCHELET.pdf",
  title: "P3-Casă — Locuință parter ≤ 150 m² prin notificare",
  route: "Notificare — CATUC art. 294 (2) a) (ii) — de pregătit pentru 2027",
  when: "rural intravilan, o singură locuință, parter (sau demisol + parter), fără subsol, ≤ 150 m² desfășurat, acces și lot propriu, în afara zonelor protejate; proiect-tip sau proiect individual, după Ghidul OAR pentru specificul rural, avizat de arhitectul-șef de județ",
  filing: "da: F-NOT_01 (A.2) + proiect + studiu geotehnic + studiu topografic + aviz arhitect-șef de județ + extras CF + taxa",
  signatures: "arhitect (TNA) + inginer structurist + ingineri instalații; avizul arhitectului-șef de județ; beneficiarul pe F-NOT_01",
  after: "ca la P3: aprobare tacită 15 zile lucrătoare (art. 296) ❓ de confirmat pentru casă",
  open: [
    "Ghidul OAR pentru specificul rural: de citit înainte de a construi P3-Casă.",
    "Performanța energetică pentru casa nouă ≤ 150 m² (certificat / nZEB): ce se cere și când.",
    "Verificarea tehnică a proiectului (verificatori atestați): când e cerută?",
    "Un set de 3–5 proiecte ModulCA „tip” (2, 3, 4 camere): de vorbit cu arhitectul partener.",
  ],
  items: [
    ...pick(["F.1"]).map((i) => ({ ...i, status: "nu-se-aplica" as const, title: i.title + " (varianta anexă — înlocuită de F.1b)" })),
    ...CASA_EXTRA.slice(0, 1),
    ...pick(["F.2", "F.3", "W.1", "W.2"]),
    ...CASA_EXTRA.slice(1, 4),
    ...pick(["W.6", "W.7", "W.8", "D.1", "D.2", "D.3", "D.4", "D.5", "D.6", "D.7", "D.8", "D.9", "D.10", "D.11", "D.12"]),
    ...CASA_EXTRA.slice(4),
    ...pick(["C.1", "C.2", "C.3", "C.4", "C.5", "S.1", "S.2", "S.3"]),
  ],
};

// ── P4 ──────────────────────────────────────────────────────────────────
const P4_ITEMS: SampleItem[] = [
  // Etapa 1 — certificatul de urbanism
  { code: "F.CU", group: "Formulare", title: "Etapa 1 · F_CU_04 — cerere pentru certificatul de urbanism (construire)",
    legal: "Ordinul 975/2026",
    contains: ["precompletat din dosar: solicitant, imobil, nr. cadastral / CF, scopul (construire anexă / locuință)", "anexe: plan de încadrare, plan de situație / extras din planul cadastral, extras CF ≤ 30 zile, dovada taxei CU"],
    source: "A + B + C", signer: "beneficiarul", status: "de-construit" },
  { code: "V.CU", group: "Avize și acorduri", title: "Etapa 1 · Certificatul de urbanism (rezultat)",
    contains: ["regimul juridic, economic, tehnic al terenului", "lista avizelor și acordurilor cerute"], source: "primăria (≤ 30 zile ❓)", signer: "primarul / arhitectul-șef", status: "extern" },
  // Etapa 2 — avize
  { code: "V.L", group: "Avize și acorduri", title: "Etapa 2 · Lista de lucru a avizelor (din CU) + cererile tip",
    contains: ["aplicația citește lista din CU și generează cererile", "starea fiecărui aviz (depus / primit)"], source: "CU încărcat de client + B datele locului", signer: "beneficiarul (pe cereri)", status: "de-construit" },
  { code: "V.U", group: "Avize și acorduri", title: "Avize de utilități: energie, apă-canal, gaz, telecomunicații, salubritate",
    contains: ["după lista din CU"], source: "furnizorii", signer: "—", status: "extern" },
  { code: "V.M", group: "Avize și acorduri", title: "Mediu (APM) · sănătate publică (DSP)",
    contains: ["după lista din CU"], source: "APM, DSP", signer: "—", status: "extern" },
  { code: "V.A", group: "Avize și acorduri", title: "După caz: ISU, cultură (zone protejate), drumuri, comisia de acord unic",
    legal: "CATUC art. 296 (1) c)", contains: ["ISU rar la locuință", "cultură doar în zone protejate", "drumuri la acces din drum județean / național"], source: "instituțiile din CU", signer: "—", status: "extern" },
  // Etapa 3 — PAC + cererea
  { code: "F.A1", group: "Formulare", title: "Etapa 3 · F_A_01 — cerere pentru autorizația de construire",
    contains: ["precompletat din dosar și CU", "lista anexelor (PAC, avize, CF, taxe)"], source: "A + B + C + nr. CU", signer: "beneficiarul", status: "de-construit" },
  { code: "F.A3", group: "Formulare", title: "Etapa 3 · F_A_03 — declarație pe propria răspundere",
    contains: ["declarația beneficiarului din Ordinul 975"], source: "A", signer: "beneficiarul", status: "de-construit" },
  { ...byCode("W.1"), code: "W.1", title: "Foaie de capăt și lista proiectanților (faza D.T.A.C.)" },
  { code: "W.3", group: "Piese scrise", title: "Memoriu tehnic arhitectură (Anexa 2 pct. 1.4.2 a–k)",
    legal: "CATUC Anexa 2",
    contains: ["teren, lucrări, soluții", "accesul din drum, parcare", "utilități, deșeuri, vecinătăți, mediu"], source: "C proiectul + B + CU", signer: "arhitect (TNA)", status: "partial", real: ["memoriu"] },
  { code: "W.4", group: "Piese scrise", title: "Memorii de specialitate: structură, instalații",
    contains: ["structura de lemn și fundația", "instalațiile"], source: "C proiectul", signer: "ingineri pe specialități", status: "de-construit" },
  { code: "G.1", group: "Studii", title: "Documentație geotehnică verificată",
    contains: ["studiul geotehnic + referatul verificatorului Af"], source: "geotehnician + verificator", signer: "geotehnician, verificator", status: "extern" },
  { code: "G.3", group: "Studii", title: "Expertiza influenței asupra vecinătăților (dacă e cazul)",
    contains: ["doar dacă lucrarea afectează clădiri vecine"], source: "expert tehnic", signer: "expert tehnic", status: "nu-se-aplica" },
  { code: "D.1", group: "Piese desenate", title: "Plan de încadrare (1:25.000 – 1:1.000)",
    contains: ["amplasamentul pe hartă"], source: "B coordonatele", signer: "arhitect (TNA)", status: "de-construit" },
  { code: "D.3", group: "Piese desenate", title: "Plan de situație existent și propus în Stereo 70, vizat OCPI",
    contains: ["pe ridicarea topo, cu 2 poze", "distanțe, cote, accese, parcare"], source: "studiul topo (extern) + C", signer: "arhitect (TNA), topograf", status: "extern" },
  { code: "D.R", group: "Piese desenate", title: "Plan rețele subterane / branșamente",
    contains: ["rețelele existente și propuse"], source: "B + avizele de utilități", signer: "inginer instalații", status: "de-construit" },
  ...P3_ITEMS.filter((i) => ["D.4", "D.6", "D.7", "D.8"].includes(i.code)),
  { ...byCode("D.5"), code: "D.5", title: "Plan fundații (de principiu)" },
  { code: "D.I", group: "Piese desenate", title: "Inserția în sit (grafic + foto)",
    contains: ["randare pe poza terenului, vederi din stradă"], source: "C randarea 3D + pozele clientului", signer: "arhitect (TNA)", status: "partial" },
  { code: "D.S", group: "Piese desenate", title: "Structură și instalații de principiu",
    contains: ["planuri de principiu, nu de execuție"], source: "C proiectul", signer: "ingineri pe specialități", status: "de-construit" },
  { code: "Q.1", group: "Studii", title: "Verificarea tehnică a proiectului pe cerințe ❓",
    contains: ["referatele verificatorilor atestați (de confirmat ce se cere la anexă / casă mică)"], source: "verificatori atestați", signer: "verificatori", status: "extern" },
  { code: "C.T", group: "Acte de la client", title: "CU, avizele din CU, extras CF, dovada OAR (timbrul de arhitectură), taxele AC",
    contains: ["copii ale actelor obținute în etapele 1–2", "taxa AC calculată (calculator de construit)"], source: "clientul + calculatorul de taxe", signer: "—", status: "extern" },
  ...P3_ITEMS.filter((i) => ["C.1", "C.4"].includes(i.code)),
  // Etapa 4 — pe șantier
  { code: "F.A8", group: "Pe șantier și după", title: "F_A_08 / F_A_09 — anunțul începerii lucrărilor (primărie / ISC)",
    contains: ["data începerii, executantul, dirigintele de șantier ❓"], source: "A + datele de șantier", signer: "beneficiarul", status: "de-construit" },
  { code: "F.A10", group: "Pe șantier și după", title: "F_A_10 / F_A_11 — anunțul terminării lucrărilor",
    contains: ["data terminării, convocarea la recepție"], source: "A + datele de șantier", signer: "beneficiarul", status: "de-construit" },
  { code: "S.4", group: "Pe șantier și după", title: "Diriginte de șantier ❓ · asigurările executantului",
    legal: "CATUC art. 556 alin. 7–8", contains: ["contractul dirigintelui ❓", "polițele executantului, prezentate la început"], source: "executantul / dirigintele", signer: "—", status: "extern" },
  ...P3_ITEMS.filter((i) => ["S.1", "S.2"].includes(i.code)),
  { code: "S.5", group: "Pe șantier și după", title: "Intabularea construcției",
    contains: ["documentația cadastrală de intabulare după recepție"], source: "topograf / OCPI", signer: "—", status: "extern" },
];

export const LEVEL_P4: SampleLevel = {
  id: "P4",
  fileName: "P4-autorizatie-construire-SCHELET.pdf",
  title: "P4 — Autorizație de construire",
  route: "CU (F_CU_04) → avize → PAC (Anexa 2; Anexa 3 la locuința rurală P+M ≤ 150 m²) → F_A_01 → F_A_08–11",
  when: "orașul, zonele protejate, localitățile rurale din zonele metropolitane, tot ce nu intră la P2 / P3",
  filing: "da, în trei etape: certificat de urbanism, avize, cererea de autorizare cu PAC",
  signatures: "arhitect (TNA), ingineri pe specialități, verificatori atestați; beneficiarul pe formulare",
  after: "autorizația, apoi anunțurile de început / sfârșit (F_A_08–11), recepție, carte tehnică, intabulare",
  open: [
    "Verificarea tehnică a proiectului: ce cerințe se verifică la o anexă / casă mică.",
    "Dirigintele de șantier la construcții mici.",
    "Termenul real al CU și al avizelor pe județe.",
    "Cotele de taxe (CU, AC, ISC, timbrul OAR).",
  ],
  items: P4_ITEMS,
};

// ── P5 ──────────────────────────────────────────────────────────────────
const tbd = (code: string, group: SampleItem["group"], title: string, contains: string[], signer = "de definit"): SampleItem =>
  ({ code, group, title, contains, source: "de definit (2027)", signer, status: "de-definit" });

export const LEVEL_P5: SampleLevel = {
  id: "P5",
  fileName: "P5-multi-modul-SCHELET-de-definit.pdf",
  title: "P5 — Mai mult de o anexă (case, 2+ module, spații comerciale) — DE DEFINIT",
  route: "autorizație de construire (straturi peste P4); pentru locuința rurală parter ≤ 150 m² există traseul mai rapid P3-Casă (art. 294 (2) a) (ii))",
  when: "case, 2+ module legate, spații comerciale — 2027",
  filing: "da (ca la P4)",
  signatures: "ca la P4 + specialitățile în plus (instalații complete, energie)",
  open: [
    "Conținutul P5 nu e definit în documente: doar „straturi adăugate peste P4 (structură, instalații, energie, avize complete)”.",
    "Locuință: P3-Casă (notificare) sau P4 / P5 (autorizație) — după loc și mărime.",
    "Spații comerciale: ce avize în plus (ISU, DSP, mediu) ❓.",
    "Module fabricate și livrate de noi: agrement tehnic / evaluare tehnică europeană ❓ (art. 557–559).",
  ],
  items: [
    { code: "B.1", group: "Piese scrise", title: "Tot pachetul P4 (bază)",
      contains: ["CU, avize, PAC, F_A_01, F_A_08–11 — vezi P4-autorizatie-construire-SCHELET.pdf"], source: "pachetul P4", signer: "ca la P4", status: "de-construit" },
    tbd("M.1", "Piese desenate", "Planuri de ansamblu multi-modul", ["gruparea modulelor, rosturi, îmbinări între module", "acoperiș comun ❓ (plat EPDM în MVP; în 2 / 4 ape la final)"], "arhitect (TNA)"),
    tbd("M.2", "Piese scrise", "Proiect de structură complet (cu calcul) + verificare", ["module alăturate, ancorare, fundația comună", "referatul verificatorului"], "inginer structurist, verificator"),
    tbd("M.3", "Piese scrise", "Proiecte de instalații complete", ["sanitare, termice, ventilare, electrice, eventual fotovoltaic"], "ingineri instalații"),
    tbd("M.4", "Piese scrise", "Performanța energetică / certificat energetic", ["Mc 001, nZEB pentru locuințe noi ❓ (anexele < 50 m² sunt scutite)"], "auditor energetic"),
    tbd("M.5", "Avize și acorduri", "Avize complete (după CU și funcțiune)", ["utilități, mediu, DSP, ISU la spații comerciale ❓"], "—"),
    tbd("M.6", "Piese scrise", "Transport și montaj module", ["gabarit pe trailer (≤ 4,0 m ❓), macara, ordinea de montaj"], "—"),
    tbd("M.7", "Piese scrise", "Agrement tehnic / evaluare tehnică europeană (doar dacă livrăm module fabricate)", ["art. 557–559 CATUC"], "—"),
    ...P3_ITEMS.filter((i) => ["D.4", "D.7"].includes(i.code)),
  ],
};
