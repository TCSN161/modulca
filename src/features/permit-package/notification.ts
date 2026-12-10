/**
 * 5.31 — the notification forms of package P3, as data (Ordinul MDLPA
 * 975/2026, M.Of. 711 bis / 26.08.2026; field lists in
 * docs/research/2026-11-30-R3b-order-975-notification-form.md §3–§5, §8):
 *   F-NOT_01 notificarea (secțiunile 1–9), precompletată;
 *   F-NOT_07 anunțul de terminare a lucrărilor + invitația la recepție (model);
 *   F=02 panoul de identificare a investiției (model).
 * The official layout was read as flattened text only, so the PDF is a
 * faithful structured page marked "machetă după formularul oficial":
 * the beneficiary files the official form. Rules (R3b §8): the authority's
 * fields stay blank; personal data the client did not give stay dotted
 * blanks; the declaration (§7) is never pre-accepted; designers' names,
 * TNA numbers and signatures are always left to the designers.
 * Pure Romanian text. Draft, not legal advice.
 */
import { roNum } from "./conformity";
import { roDate } from "./projectData";
import type { PackageInputs, TriState } from "./types";

export const FORM_MOCKUP_RO = "MACHETĂ după formularul oficial — Ordinul MDLPA nr. 975/2026 (M.Of. nr. 711 bis din 26.08.2026). Se depune pe formularul oficial; macheta servește la precompletare.";

/** Checkbox state: ticked from the project data, suggested (the client confirms), or empty. */
export type Tick = "yes" | "suggested" | "no";
export interface FormBox { label: string; tick: Tick }
export interface FormRow { label: string; value: string }
export interface FormSection {
  no: string;
  title: string;
  rows?: FormRow[];
  boxes?: FormBox[];
  /** Fixed text (declarations, notes). */
  text?: string[];
  /** Rows of signature cells (role, name, TNA / attestation, signature), all blank. */
  signers?: string[];
}
export interface FormDoc { code: string; title: string; subtitle: string; authorityNote: string; sections: FormSection[] }

export const DOTS = "……………………………";
const v = (s: string | number | undefined) => (s === undefined || s === "" ? DOTS : String(s));
const tri = (t: TriState, want: "yes" | "no"): Tick => (t === "unknown" ? "no" : t === want ? "suggested" : "no");

/** "Primăria com. Exemplu, județul Ilfov" (suggested; the client confirms). */
export function authorityRo(inp: Pick<PackageInputs, "client">): string {
  const { locality, county } = inp.client;
  return locality ? `Primăria ${locality}${county ? `, județul ${county}` : ""}` : DOTS;
}

export function personalRows(inp: PackageInputs): FormRow[] {
  const c = inp.client;
  return [
    { label: "Nume și prenume", value: c.fullName || DOTS },
    { label: "CNP", value: v(c.cnp) },
    { label: "Act de identitate (seria, numărul, eliberat de, la data)", value: v(c.idDocument) },
    { label: "Domiciliul (județ, localitate, sat / sector, stradă, nr., sc., et., ap., cod poștal, țara)", value: v(c.domicile) },
    { label: "Telefon / fax", value: v(c.phone) },
    { label: "E-mail", value: v(c.email) },
  ];
}

/** Short description of the annex for §4 / §5 of the forms. */
export function worksRo(inp: PackageInputs): string {
  const p = inp.project;
  const mods = p.moduleCount === 1 ? "un modul prefabricat" : `${p.moduleCount} module prefabricate`;
  return `anexă gospodărească (${p.useRo}), construcție nouă exterioară locuinței unifamiliale, din ${mods} din lemn, Sc = ${roNum(p.builtAreaM2)} m², H max = ${roNum(p.totalHeightM)} m, parter, acoperiș plat`;
}

export function fNot01(inp: PackageInputs): FormDoc {
  const { client, site, project } = inp;
  return {
    code: "F-NOT_01",
    title: "NOTIFICARE",
    subtitle: "privind executarea lucrărilor în baza notificării — CATUC (Legea nr. 169/2026) art. 294–298",
    authorityNote: "Nr. de înregistrare ……………… din ……………… (se completează de autoritate)",
    sections: [
      { no: "1", title: "Instituția", rows: [{ label: "Primăria / consiliul județean", value: authorityRo(inp) }] },
      {
        no: "2", title: "Solicitantul (beneficiarul)", rows: personalRows(inp),
        boxes: [
          { label: "titular al dreptului de proprietate", tick: client.ownerRole === "owner" ? "yes" : client.ownerRole ? "no" : "suggested" },
          { label: "împuternicit al titularului", tick: client.ownerRole === "proxy" ? "yes" : "no" },
        ],
      },
      {
        no: "3", title: "Imobilul",
        rows: [
          { label: "Localizare / adresă", value: client.plotAddress || DOTS },
          { label: "Nr. cadastral", value: v(client.cadastralNo) },
          { label: "Carte funciară nr.", value: v(client.landBookNo) },
          { label: "Suprafață (mp)", value: client.plotAreaM2 ? roNum(client.plotAreaM2) : DOTS },
          { label: "Documentația de urbanism / UTR / reglementarea aplicabilă", value: site.utr ? site.utr : "……………… (de confirmat de arhitect)" },
        ],
        boxes: [
          { label: "intravilan", tick: tri(site.intravilan, "yes") },
          { label: "extravilan", tick: tri(site.intravilan, "no") },
          { label: "mediu rural", tick: tri(site.rural, "yes") },
          { label: "mediu urban", tick: tri(site.rural, "no") },
          { label: "Localitate rurală în zonă metropolitană: DA", tick: tri(site.metropolitanArea, "yes") },
          { label: "NU", tick: tri(site.metropolitanArea, "no") },
          { label: "neaplicabil", tick: "no" },
          { label: "în afara zonelor construite protejate și a zonelor de protecție a monumentelor", tick: tri(site.protectedArea, "no") },
          { label: "în zonă construită protejată / zonă de protecție a monumentelor", tick: tri(site.protectedArea, "yes") },
          { label: "monument istoric / în curs de clasare / valoare arhitecturală sau istorică", tick: "no" },
          { label: "alt regim special", tick: "no" },
        ],
      },
      {
        no: "4", title: "Lucrările notificate (art. 294)",
        boxes: [
          { label: "A.1 — construcții noi exterioare locuinței unifamiliale, în intravilanul localităților rurale (art. 294 alin. 2 lit. a pct. i)", tick: "suggested" },
          { label: "A.2 — locuință unifamilială (P sau D+P, ≤ 150 m²)", tick: "no" },
          { label: "B.1–B.11 (clădiri existente), C.1–C.6 (zone protejate), D.1–D.8 (amenajări) — nu se aplică", tick: "no" },
        ],
        text: [`Descrierea lucrării: ${worksRo(inp)}.`, "Încadrarea propusă (A.1) se confirmă de arhitect."],
      },
      {
        no: "5", title: "Proiectul tehnic de execuție cu conținut simplificat",
        rows: [
          { label: "Denumire / cod proiect", value: `${project.projectTitle} / ${project.projectNo}` },
          { label: "Nr. / data", value: `${project.projectNo} / ${roDate(project.date)}` },
        ],
        signers: ["Arhitectură / coordonare (nume, nr. TNA, semnătura)", "Structură (nume, semnătura)", "Instalații (nume, specialitatea)", "Alte specialități (nume, atestat, semnătura)"],
      },
      {
        no: "6", title: "Se anexează",
        boxes: [
          { label: "dovada titlului asupra imobilului (extras de carte funciară)", tick: "suggested" },
          { label: "proiectul tehnic de execuție cu conținut simplificat (acest pachet, semnat de proiectanți)", tick: "suggested" },
          { label: "studiu geotehnic — obligatoriu la locuințe unifamiliale (nu se aplică anexei)", tick: "no" },
          { label: "studiu topografic — obligatoriu la locuințe unifamiliale (nu se aplică anexei)", tick: "no" },
          { label: "aviz / acord pentru patrimoniu — după caz (nu, în afara zonelor protejate)", tick: "no" },
          { label: "aviz arhitect-șef al județului — obligatoriu la locuințe unifamiliale (nu se aplică anexei)", tick: "no" },
          { label: "dovada plății taxei (jumătate din taxa de autorizare, art. 313 — se calculează la primărie)", tick: "suggested" },
        ],
      },
      {
        no: "7", title: "Răspunderea și obligațiile beneficiarului",
        text: [
          "Declarația se citește și se semnează pe formularul oficial; nu este bifată sau acceptată în avans. Pe scurt (nu este textul oficial):",
          "• lucrările se încadrează strict în art. 294; confirmarea înregistrării nu este aprobare; proiectanții răspund pentru proiect; autoritatea nu răspunde pentru litigii sau sarcini asupra imobilului;",
          "• pe toată durata execuției se afișează panoul de identificare a investiției (art. 298 alin. 5, model F=02);",
          "• la terminare, recepția se face de executant, beneficiar și un reprezentant al primăriei; procesul-verbal se înscrie în Registrul Național al Construcțiilor, iar până la funcționarea acestuia o copie se transmite la ISC (art. 298 alin. 6).",
        ],
      },
      {
        no: "8", title: "Comunicarea răspunsului",
        boxes: [
          { label: "prin poștă, la domiciliu", tick: "no" },
          { label: `în format digital, la adresa de e-mail${client.email ? ` (${client.email})` : ""}`, tick: client.email ? "suggested" : "no" },
          { label: "ridicare de la sediul autorității", tick: "no" },
        ],
      },
      { no: "9", title: "Data și semnătura", rows: [{ label: "Data", value: DOTS }, { label: "Beneficiarul / reprezentantul", value: client.fullName || DOTS }, { label: "Semnătura", value: DOTS }] },
    ],
  };
}

export function fNot07(inp: PackageInputs): FormDoc {
  const { client, project } = inp;
  return {
    code: "F-NOT_07",
    title: "ANUNȚ PRIVIND FINALIZAREA LUCRĂRILOR NOTIFICATE",
    subtitle: "și invitația reprezentantului primăriei la recepție (CATUC art. 298 alin. 6) — model, se depune la terminarea lucrărilor",
    authorityNote: "Nr. de înregistrare ……………… din ……………… (se completează de autoritate)",
    sections: [
      { no: "1", title: "Instituția", rows: [{ label: "Primăria", value: authorityRo(inp) }] },
      { no: "2", title: "Beneficiarul", rows: personalRows(inp) },
      {
        no: "3", title: "Notificarea și imobilul",
        rows: [
          { label: "Notificarea nr. / data (din confirmarea F-NOT_02)", value: DOTS },
          { label: "Proiect nr. / cod", value: `${project.projectNo} — ${project.projectTitle}` },
          { label: "Imobilul (adresă, nr. cadastral)", value: `${client.plotAddress}${client.cadastralNo ? `, nr. cad. ${client.cadastralNo}` : ""}` },
        ],
      },
      {
        no: "4", title: "Lucrările",
        rows: [
          { label: "Data începerii lucrărilor (se declară aici; procedura de notificare nu are anunț separat de începere)", value: DOTS },
          { label: "Data finalizării lucrărilor", value: DOTS },
          { label: "Data, ora și locul propuse pentru recepție", value: DOTS },
        ],
      },
      { no: "5", title: "Data și semnătura", rows: [{ label: "Data", value: DOTS }, { label: "Beneficiarul", value: client.fullName || DOTS }, { label: "Semnătura", value: DOTS }] },
    ],
  };
}

export interface PanelData {
  title: string;
  rows: FormRow[];
  team: FormRow[];
  site: FormRow[];
  notes: string[];
}

/** F=02 — site identification panel (art. 298 alin. 5), model with the project's data. */
export function panelF02(inp: PackageInputs): PanelData {
  const { client, project } = inp;
  return {
    title: project.projectTitle.toUpperCase(),
    rows: [
      { label: "Regim", value: "[ ] autorizație de construire   [X] notificare (CATUC art. 294 alin. 2 lit. a pct. i)" },
      { label: "Nr. și data înregistrării notificării", value: DOTS },
      { label: "Autoritatea care a primit notificarea", value: authorityRo(inp) },
      { label: "ID Registrul Național al Construcțiilor", value: DOTS },
      { label: "Beneficiar", value: client.fullName || DOTS },
      { label: "Amplasament", value: client.plotAddress || DOTS },
      { label: "Lucrarea", value: worksRo(inp) },
      { label: "Termen de execuție (luni) · începere · terminare", value: `${DOTS} · ${DOTS} · ${DOTS}` },
    ],
    team: [
      { label: "Proiectant general / arhitectură (firmă sau nume, specialist, telefon / e-mail)", value: DOTS },
      { label: "Structură", value: DOTS },
      { label: "Instalații", value: DOTS },
      { label: "Documentație întocmită cu", value: "MCA SRL — ModulCA (fără calitate de proiectant semnatar)" },
    ],
    site: [
      { label: "Executant (nume, adresă, telefon / e-mail)", value: DOTS },
      { label: "Diriginte de șantier / responsabil tehnic cu execuția (nume, nr. autorizație, telefon)", value: DOTS },
    ],
    notes: [
      "Panoul are cel puțin 60 × 90 cm, literele titlului de cel puțin 5 cm, și se montează vizibil din drumul public pe toată durata execuției (art. 298 alin. 5).",
      "Imaginea: vedere 3D din proiect (axonometrie / randare / fațada principală).",
    ],
  };
}
