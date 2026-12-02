/**
 * PT-2 — types for the step texts of each permit route (CATUC, Law 169/2026).
 * Data only. Status: draft, not reviewed by an architect or lawyer.
 */

export type StepLang = "ro" | "en" | "nl";
export type StepText = Record<StepLang, string>;

/** F1/F2 = no formalities, N1/N2 = annex / sanitary-room notification, NH = house notification, AC = permit */
export type StepRouteKey = "F1" | "F2" | "N1" | "N2" | "NH" | "AC";

export interface RouteStep {
  /** stable id: the tracker saves step state under it (same ids as `PERMIT_STEPS` where they match) */
  id: string;
  /** false = only when the town hall, the certificate or the project asks for it */
  required: boolean;
  title: StepText;
  /** what happens in this step */
  text: StepText;
  /** documents that go in or come out */
  documents: StepText[];
  /** who does it / who signs */
  who: StepText;
  /** legal term, if the code sets one */
  deadline?: StepText;
  /** fee as a rule, never an amount */
  fee?: StepText;
  /** CATUC articles (or another act, named in full) */
  articles: string[];
}

export const t = (ro: string, en: string, nl: string): StepText => ({ ro, en, nl });
