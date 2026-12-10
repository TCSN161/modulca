/**
 * 5.32 — the P4 request forms as data (Ordinul MDLPA 975/2026, Anexa 1–2;
 * codes in docs/research/2026-11-30-R3b-order-975-notification-form.md §2):
 *   F_CU_04 cerere pentru emiterea certificatului de urbanism (construire);
 *   F_A_01 cerere pentru emiterea autorizației de construire;
 *   F_A_03 declarație pe propria răspundere (art. 93 (4), 262 (1) m), 269 (16)).
 * The order's annexes were read only as a list of codes, so each form is a
 * structured mock-up ("machetă") after the CATUC articles that set the
 * content (art. 257 CU, art. 258 / 262 AC); the beneficiary files the official
 * form. Same rules as the P3 forms (notification.ts): the authority's fields
 * blank, personal data the client did not give stay dotted, declarations
 * never pre-accepted, designers' names / TNA / signatures always blank.
 * Pure Romanian text. Draft, not legal advice.
 */
import { roNum } from "./conformity";
import { areaBalance } from "./memoriuP3";
import { authorityRo, DOTS, personalRows, worksRo, type FormBox, type FormDoc, type FormSection, type Tick } from "./notification";
import { roDate } from "./projectData";
import type { PackageInputs, TriState } from "./types";

const v = (s: string | number | undefined) => (s === undefined || s === "" ? DOTS : String(s));
const tri = (t: TriState, want: "yes" | "no"): Tick => (t === "unknown" ? "no" : t === want ? "suggested" : "no");
const m2 = (x?: number) => (x === undefined ? `${DOTS} m²` : `${roNum(x)} m²`);

function applicantSection(inp: PackageInputs): FormSection {
  const role = inp.client.ownerRole;
  return {
    no: "2", title: "Solicitantul",
    rows: [
      ...personalRows(inp),
      { label: "Persoană juridică: denumire, CUI, nr. Registrul Comerțului, reprezentant", value: "— (persoană fizică)" },
    ],
    boxes: [
      { label: "titular al dreptului de proprietate / al unui drept real", tick: role === "owner" ? "yes" : role ? "no" : "suggested" },
      { label: "împuternicit al titularului", tick: role === "proxy" ? "yes" : "no" },
    ],
  };
}

function propertySection(inp: PackageInputs, no: string): FormSection {
  const { client, site } = inp;
  return {
    no, title: "Imobilul",
    rows: [
      { label: "Adresa (județ, localitate, stradă, nr.)", value: client.plotAddress || DOTS },
      { label: "Nr. cadastral / nr. carte funciară", value: `${v(client.cadastralNo)} / ${v(client.landBookNo)}` },
      { label: "Suprafața terenului (din CF)", value: client.plotAreaM2 ? m2(client.plotAreaM2) : `${DOTS} m²` },
      { label: "Documentația de urbanism / UTR", value: site.utr ?? "……………… (din PUG; de confirmat de arhitect)" },
    ],
    boxes: [
      { label: "intravilan", tick: tri(site.intravilan, "yes") },
      { label: "extravilan", tick: tri(site.intravilan, "no") },
      { label: "mediu urban", tick: tri(site.rural, "no") },
      { label: "mediu rural", tick: tri(site.rural, "yes") },
      { label: "zonă construită protejată / zonă de protecție a monumentelor", tick: tri(site.protectedArea, "yes") },
      { label: "în afara zonelor protejate", tick: tri(site.protectedArea, "no") },
    ],
  };
}

function communication(inp: PackageInputs, no: string): FormSection {
  const e = inp.client.email;
  return {
    no, title: "Comunicarea răspunsului",
    boxes: [
      { label: "prin poștă, la domiciliu", tick: "no" },
      { label: `în format digital, la adresa de e-mail${e ? ` (${e})` : ""}`, tick: e ? "suggested" : "no" },
      { label: "ridicare de la sediul autorității", tick: "no" },
    ],
  };
}

const signature = (inp: PackageInputs, no: string): FormSection => ({
  no, title: "Data și semnătura",
  rows: [{ label: "Data", value: DOTS }, { label: "Solicitantul / reprezentantul", value: inp.client.fullName || DOTS }, { label: "Semnătura", value: DOTS }],
});

const AUTH_NOTE = "Nr. de înregistrare ……………… din ……………… (se completează de autoritate)";

/** Characteristic data of the annex (Sc, Sd, Su, height, POT / CUT proposed). */
export function characteristicRows(inp: PackageInputs) {
  const p = inp.project;
  const b = areaBalance(inp);
  return [
    { label: "Funcțiunea", value: `anexă — ${p.useRo}` },
    { label: "Regim de înălțime · H max de la teren", value: `parter · ${roNum(p.totalHeightM)} m (acoperiș plat, cornișă = H max)` },
    { label: "Suprafața construită (Sc) · desfășurată (Sd) · utilă (Su)", value: `${m2(b.annexScM2)} · ${m2(b.annexSdM2)} · ${m2(b.annexSuM2)}` },
    { label: "POT propus · CUT propus", value: `${b.potProposed === undefined ? DOTS : `${roNum(b.potProposed)} %`} · ${b.cutProposed === undefined ? DOTS : roNum(b.cutProposed, 3)}` },
    { label: "Sistem constructiv", value: `${p.moduleCount === 1 ? "un modul prefabricat" : `${p.moduleCount} module prefabricate`} din lemn (structură în cadre de lemn C24)` },
  ];
}

/** F_CU_04 — cerere pentru emiterea certificatului de urbanism, scopul: construire. */
export function fCu04(inp: PackageInputs): FormDoc {
  return {
    code: "F_CU_04",
    title: "CERERE PENTRU EMITEREA CERTIFICATULUI DE URBANISM",
    subtitle: "în scopul obținerii autorizației de construire — CATUC (Legea nr. 169/2026) art. 249, 257; Ordinul MDLPA nr. 975/2026, Anexa 1",
    authorityNote: AUTH_NOTE,
    sections: [
      { no: "1", title: "Către", rows: [{ label: "Primăria / consiliul județean", value: authorityRo(inp) }] },
      applicantSection(inp),
      propertySection(inp, "3"),
      {
        no: "4", title: "Scopul solicitării",
        boxes: [
          { label: "autorizație de construire", tick: "suggested" },
          { label: "autorizație de desființare", tick: "no" },
          { label: "alte scopuri (operațiuni notariale, cadastrale, informare)", tick: "no" },
        ],
        text: [`Descrierea succintă a investiției: ${worksRo(inp)}. Detalii în memoriul pentru CU anexat.`],
      },
      { no: "5", title: "Elemente caracteristice ale investiției propuse", rows: characteristicRows(inp) },
      {
        no: "6", title: "Se anexează",
        boxes: [
          { label: "plan de încadrare în zonă (planșa CU-1)", tick: "suggested" },
          { label: "plan de situație / extras din planul cadastral, cu amplasamentul propus (planșa CU-2)", tick: "suggested" },
          { label: "extras de carte funciară actualizat (cel mult 30 de zile)", tick: "suggested" },
          { label: "memoriu — descrierea succintă a investiției (din pachet)", tick: "suggested" },
          { label: "dovada plății taxei pentru CU", tick: "suggested" },
          { label: "împuternicire, dacă cererea o depune altă persoană", tick: "no" },
        ],
      },
      communication(inp, "7"),
      signature(inp, "8"),
    ],
  };
}

/** F_A_01 — cerere pentru emiterea autorizației de construire. */
export function fA01(inp: PackageInputs): FormDoc {
  const p = inp.project;
  const signers = ["Arhitectură — șef de proiect (nume, nr. TNA, semnătura)", "Structură (nume, atestat, semnătura)", "Instalații (nume, specialitatea, semnătura)", "Verificator atestat (nume, cerința, nr. referat)"];
  return {
    code: "F_A_01",
    title: "CERERE PENTRU EMITEREA AUTORIZAȚIEI DE CONSTRUIRE",
    subtitle: "CATUC (Legea nr. 169/2026) art. 258, 261–262; Ordinul MDLPA nr. 975/2026, Anexa 2",
    authorityNote: AUTH_NOTE,
    sections: [
      { no: "1", title: "Către", rows: [{ label: "Primăria / consiliul județean", value: authorityRo(inp) }] },
      applicantSection(inp),
      propertySection(inp, "3"),
      {
        no: "4", title: "Certificatul de urbanism și avizele",
        rows: [
          { label: "Certificatul de urbanism nr. / data / emitent", value: DOTS },
          { label: "Avizele și acordurile cerute prin CU (lista)", value: "conform listei de lucru a avizelor din pachet, completată după CU" },
        ],
      },
      {
        no: "5", title: "Lucrările",
        boxes: [{ label: "construire — construcție nouă", tick: "suggested" }, { label: "desființare", tick: "no" }, { label: "intervenție la o construcție existentă", tick: "no" }],
        text: [`Descriere: ${worksRo(inp)}.`, "Categoria de importanță și clasa de consecințe: propuse D / CC1, de stabilit de proiectanți."],
      },
      {
        no: "6", title: "Proiectul pentru autorizarea executării lucrărilor de construire (D.T.A.C.)",
        rows: [{ label: "Denumire / nr. proiect / data", value: `${p.projectTitle} / ${p.projectNo} / ${roDate(p.date)}` }],
        signers,
      },
      {
        no: "7", title: "Date caracteristice",
        rows: [
          ...characteristicRows(inp),
          { label: "Valoarea lucrărilor, fără TVA (lei, din devizul general)", value: DOTS },
          { label: "Durata de execuție propusă (luni)", value: DOTS },
        ],
      },
      {
        no: "8", title: "Se anexează (art. 262 alin. 1)",
        boxes: [
          { label: "certificatul de urbanism (copie)", tick: "suggested" },
          { label: "extrase de plan cadastral și de carte funciară (cel mult 30 de zile)", tick: "suggested" },
          { label: "D.T.A.C. — două exemplare, semnat de proiectanți și verificatori", tick: "suggested" },
          { label: "avizele și acordurile cerute prin CU / actul autorității de mediu", tick: "suggested" },
          { label: "documentația geotehnică verificată", tick: "suggested" },
          { label: "dovada luării în evidență a proiectului la OAR", tick: "suggested" },
          { label: "dovada plății taxei AC și a timbrului de arhitectură", tick: "suggested" },
          { label: "declarația pe propria răspundere F_A_03", tick: "suggested" },
          { label: "expertiza privind influența asupra vecinătăților — doar dacă se cere", tick: "no" },
        ],
      },
      communication(inp, "9"),
      signature(inp, "10"),
    ],
  };
}

/** F_A_03 — declarație pe propria răspundere (summary; the official text is read on the form). */
export function fA03(inp: PackageInputs): FormDoc {
  const boxes: FormBox[] = [
    { label: "datele din cerere și din documentația anexată sunt reale", tick: "no" },
    { label: "nu există litigii sau sarcini asupra imobilului care să împiedice lucrarea — de completat după extrasul CF", tick: "no" },
  ];
  return {
    code: "F_A_03",
    title: "DECLARAȚIE PE PROPRIA RĂSPUNDERE",
    subtitle: "CATUC art. 93 alin. (4), art. 262 alin. (1) lit. m), art. 269 alin. (16); Ordinul MDLPA nr. 975/2026, Anexa 2",
    authorityNote: AUTH_NOTE,
    sections: [
      { no: "1", title: "Declarantul", rows: personalRows(inp).slice(0, 4) },
      propertySection(inp, "2"),
      {
        no: "3", title: "Declarația",
        text: [
          "Textul declarației se citește și se semnează pe formularul oficial; aici nu este bifat sau acceptat în avans. Pe scurt (nu este textul oficial), declarantul își asumă, sub sancțiunea legii penale pentru fals în declarații:",
        ],
        boxes,
      },
      signature(inp, "4"),
    ],
  };
}
