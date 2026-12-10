/**
 * 5.32 — the P4 start / end notices as data (Ordinul MDLPA 975/2026, Anexa 2):
 *   F_A_08 / F_A_09 înștiințarea privind data începerii lucrărilor — către
 *   autoritatea emitentă / către ISC (CATUC art. 278; cotele art. 143 (4), 352 (2) a));
 *   F_A_10 / F_A_11 înștiințarea privind terminarea lucrărilor — către
 *   autoritate / ISC (art. 280; regularizarea taxei, restul cotei ISC).
 * Models: filed after the permit is issued. Mock-ups after the CATUC
 * articles (the official layout was not read); dates, permit number,
 * executant and site supervisor stay blank. Pure Romanian text.
 */
import { authorityRo, DOTS, personalRows, worksRo, type FormDoc, type FormSection } from "./notification";
import type { PackageInputs } from "./types";

type Notice = "F_A_08" | "F_A_09" | "F_A_10" | "F_A_11";
export const PERMIT_NOTICES: Notice[] = ["F_A_08", "F_A_09", "F_A_10", "F_A_11"];

const ISC_RO = "Inspectoratul de Stat în Construcții — inspectoratul regional / județean ……………";

const TITLES: Record<Notice, { title: string; subtitle: string; to: (inp: PackageInputs) => string }> = {
  F_A_08: { title: "ÎNȘTIINȚARE PRIVIND DATA ÎNCEPERII LUCRĂRILOR", subtitle: "către autoritatea care a emis autorizația — CATUC art. 278", to: authorityRo },
  F_A_09: { title: "ÎNȘTIINȚARE PRIVIND DATA ÎNCEPERII LUCRĂRILOR", subtitle: "către Inspectoratul de Stat în Construcții — CATUC art. 278, art. 143 alin. (4), art. 352 alin. (2) lit. a)", to: () => ISC_RO },
  F_A_10: { title: "ÎNȘTIINȚARE PRIVIND TERMINAREA LUCRĂRILOR", subtitle: "către autoritatea care a emis autorizația — CATUC art. 280 (recepția cu reprezentantul emitentului)", to: authorityRo },
  F_A_11: { title: "ÎNȘTIINȚARE PRIVIND TERMINAREA LUCRĂRILOR", subtitle: "către Inspectoratul de Stat în Construcții — CATUC art. 280, art. 352 alin. (2) lit. b)", to: () => ISC_RO },
};

/** One notice (model): the permit and the works, the dates and the people on site. */
export function permitNotice(inp: PackageInputs, code: Notice): FormDoc {
  const t = TITLES[code];
  const start = code === "F_A_08" || code === "F_A_09";
  const isc = code === "F_A_09" || code === "F_A_11";
  const { client, project } = inp;
  const sections: FormSection[] = [
    { no: "1", title: "Către", rows: [{ label: "Instituția", value: t.to(inp) }] },
    { no: "2", title: "Titularul autorizației", rows: personalRows(inp) },
    {
      no: "3", title: "Autorizația și lucrarea",
      rows: [
        { label: "Autorizația de construire nr. / data / emitent", value: DOTS },
        { label: "Imobilul (adresă, nr. cadastral)", value: `${client.plotAddress}${client.cadastralNo ? `, nr. cad. ${client.cadastralNo}` : ""}` },
        { label: "Lucrarea", value: worksRo(inp) },
        { label: "Proiect nr. / denumire", value: `${project.projectNo} — ${project.projectTitle}` },
        { label: "ID Registrul Național al Construcțiilor", value: DOTS },
      ],
    },
    start
      ? {
          no: "4", title: "Începerea lucrărilor",
          rows: [
            { label: "Data începerii lucrărilor", value: DOTS },
            { label: "Executantul (denumire, CUI, responsabil tehnic cu execuția)", value: DOTS },
            { label: "Dirigintele de șantier (nume, nr. autorizație ISC)", value: DOTS },
            { label: "Valoarea lucrărilor autorizate, fără TVA (lei)", value: DOTS },
          ],
          text: isc
            ? ["Se anexează dovada plății cotei pentru controlul statului (0,1 %, art. 143 alin. 4) și a primei tranșe a cotei ISC (50 % din 0,5 %, art. 352 alin. 2 lit. a). Sumele: tabelul de taxe din pachet."]
            : ["Panoul de identificare a investiției se montează cel târziu la data începerii lucrărilor (art. 279)."],
        }
      : {
          no: "4", title: "Terminarea lucrărilor",
          rows: [
            { label: "Data terminării lucrărilor", value: DOTS },
            { label: "Valoarea finală a lucrărilor, fără TVA (lei)", value: DOTS },
            { label: "Data, ora și locul propuse pentru recepție", value: DOTS },
          ],
          text: isc
            ? ["Se anexează dovada plății diferenței cotei ISC până la 0,5 % din valoarea finală (art. 352 alin. 2 lit. b), înainte de semnarea procesului-verbal de recepție."]
            : ["Taxa de autorizare se regularizează după valoarea finală înainte de recepție; la recepție participă reprezentantul emitentului autorizației (art. 280)."],
        },
    { no: "5", title: "Data și semnătura", rows: [{ label: "Data", value: DOTS }, { label: "Titularul autorizației", value: client.fullName || DOTS }, { label: "Semnătura", value: DOTS }] },
  ];
  return {
    code,
    title: t.title,
    subtitle: `${t.subtitle} — model, se depune după emiterea autorizației`,
    authorityNote: "Nr. de înregistrare ……………… din ……………… (se completează de autoritate)",
    sections,
  };
}
