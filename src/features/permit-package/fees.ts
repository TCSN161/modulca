/**
 * 5.32 — P4 fee table. Only rates written in the repo's CATUC text
 * (docs/references/catuc/catuc-169-2026-text.md) are computed:
 *   ISC quota 0,5 % of the works value without VAT (art. 352 alin. 1–2:
 *   half at the start notice, the rest before the reception report);
 *   state-control quota 0,1 % of the authorised works value (art. 143 alin. 4).
 * The CU and AC fees (Codul fiscal art. 474, art. 313 alin. 1 CATUC) and the
 * architecture stamp (Legea 35/1994 art. 1 alin. 4) have no rate in the repo:
 * those rows say "de completat" (the town hall / OAR gives the amount).
 * The works value is the app's indicative estimate unless the general
 * estimate (deviz general) gives it. Pure, Romanian text. Not tax advice.
 */
import { roNum } from "./conformity";

export interface FeeRow {
  name: string;
  /** Legal basis (Romanian). */
  basisRo: string;
  /** Rate text, or "de completat". */
  rateRo: string;
  /** Amount in EUR when computable, else undefined (de completat). */
  amountEur?: number;
  /** When and to whom it is paid (Romanian). */
  whenRo: string;
}

export const ISC_QUOTA = 0.005;
export const STATE_CONTROL_QUOTA = 0.001;
export const TODO_RO = "de completat";

/** "1.234,50 €" */
export const eur2Ro = (v: number) => `${roNum(Math.round(v * 100) / 100)} €`;

/**
 * Fee rows of a P4 package. `worksValueEur` = value of the works without VAT
 * (indicative estimate or deviz general); undefined → every amount "de completat".
 */
export function feeTable(worksValueEur?: number): FeeRow[] {
  const v = worksValueEur && worksValueEur > 0 ? worksValueEur : undefined;
  return [
    {
      name: "Taxa pentru certificatul de urbanism (CU)",
      basisRo: "CATUC art. 253 alin. (10); Codul fiscal art. 474 alin. (1)–(4), după suprafața terenului; hotărârea consiliului local",
      rateRo: TODO_RO,
      whenRo: "la depunerea cererii F_CU_04, la primărie",
    },
    {
      name: "Taxa pentru autorizația de construire (AC)",
      basisRo: "CATUC art. 313 alin. (1); Codul fiscal art. 474, din valoarea autorizată a lucrărilor",
      rateRo: TODO_RO,
      whenRo: "la depunerea cererii F_A_01; se regularizează înainte de recepție, după valoarea finală",
    },
    {
      name: "Taxa de timbru de arhitectură (OAR)",
      basisRo: "CATUC art. 313 alin. (1); Legea nr. 35/1994 art. 1 alin. (4)",
      rateRo: TODO_RO,
      whenRo: "înainte de emiterea AC (dovada se atașează, dacă e cazul)",
    },
    {
      name: "Cota pentru controlul statului (0,1 %)",
      basisRo: "CATUC art. 143 alin. (4)",
      rateRo: "0,1 % din valoarea lucrărilor autorizate",
      ...(v ? { amountEur: v * STATE_CONTROL_QUOTA } : {}),
      whenRo: "la înștiințarea privind începerea lucrărilor (F_A_09)",
    },
    {
      name: "Cota către ISC — tranșa 1 (50 % din 0,5 %)",
      basisRo: "CATUC art. 352 alin. (1)–(2) lit. a)",
      rateRo: "0,25 % din valoarea lucrărilor autorizate, fără TVA",
      ...(v ? { amountEur: v * ISC_QUOTA * 0.5 } : {}),
      whenRo: "la transmiterea înștiințării de începere a lucrărilor la ISC (F_A_09, art. 278)",
    },
    {
      name: "Cota către ISC — diferența până la 0,5 %",
      basisRo: "CATUC art. 352 alin. (2) lit. b)",
      rateRo: "0,5 % din valoarea finală, fără TVA, minus tranșa 1",
      ...(v ? { amountEur: v * ISC_QUOTA * 0.5 } : {}),
      whenRo: "până la semnarea procesului-verbal de recepție (după F_A_11); suma exactă după valoarea finală",
    },
    {
      name: "Taxele avizelor (operatori, APM, DSP, cultură …)",
      basisRo: "tarifele fiecărui emitent",
      rateRo: TODO_RO,
      whenRo: "la depunerea fiecărei cereri de aviz (etapa 2)",
    },
  ];
}

export const FEE_NOTES_RO = [
  "Se calculează aici numai cotele scrise în CATUC (art. 143 alin. 4 și art. 352). Taxele CU și AC (Codul fiscal art. 474) și timbrul de arhitectură nu au cota în documentele proiectului: suma o comunică primăria, respectiv OAR.",
  "Baza de calcul este valoarea lucrărilor fără TVA, declarată în cererea F_A_01 după devizul general. Valoarea din tabel este estimarea orientativă a aplicației ModulCA (fără proiectare), în euro; plata se face în lei, la cursul zilei.",
  "Nu este consultanță fiscală. Sumele se verifică la primărie și la ISC înainte de plată.",
];
