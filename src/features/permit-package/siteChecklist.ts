/**
 * 5.28 — site checklist for the "jos îngropat" (sunk low) module, R11 §5
 * (docs/research/2026-12-09-R11-modul-ingropat-baza.md). Costin, 9 Dec:
 * MANDATORY before the sunk variant is sold; if the site fails, the app
 * recommends the medium module (3,00 m, P3).
 *
 * Data-driven: one row per check. Each row says which answer stops the sunk
 * variant (`failsOn`) and, optionally, a rule that needs another answer
 * (clay soil only stops it when the drain has no outlet). Pure: the server
 * (eligibility), the dossier form and the PDF (memoriu) read the same rows.
 * Orientative, to be confirmed by an engineer (R11 §7).
 */
import type { LocalText } from "./types";

export type SiteCheckId = "waterTable" | "infiltration" | "drainOutlet" | "floodZone" | "claySoil" | "maintenance";
export type SiteAnswer = "yes" | "no" | "";
export type SiteAnswers = Partial<Record<SiteCheckId, SiteAnswer>>;

export interface SiteCheck {
  id: SiteCheckId;
  question: LocalText;
  hint?: LocalText;
  /** The answer that stops the sunk variant. */
  failsOn: "yes" | "no";
  /** Romanian line for the memoriu / compliance text. */
  memoRo: string;
}

export const SITE_CHECKS: SiteCheck[] = [
  {
    id: "waterTable",
    question: {
      ro: "Ați săpat o groapă de probă de ≈ 1 m (ideal în sezonul umed, feb–apr) și apa a apărut mai sus de ≈ 1 m sub teren?",
      en: "Did you dig a ≈ 1 m test pit (ideally in the wet season, Feb–Apr) and did water show up higher than ≈ 1 m below ground?",
      nl: "Heeft u een proefput van ≈ 1 m gegraven (bij voorkeur in het natte seizoen, feb–apr) en kwam er water hoger dan ≈ 1 m onder het maaiveld?",
    },
    hint: {
      ro: "Patul de pietriș are fundul la −0,55 m; apa trebuie să rămână cu cel puțin 50 cm mai jos.",
      en: "The gravel bed bottom is at −0.55 m; water must stay at least 50 cm lower.",
      nl: "De bodem van het grindbed ligt op −0,55 m; het water moet minstens 50 cm lager blijven.",
    },
    failsOn: "yes",
    memoRo: "groapă de probă ≈ 1 m: nivelul apei subterane la cel puțin 50 cm sub fundul patului (−0,55 m)",
  },
  {
    id: "infiltration",
    question: {
      ro: "Test de infiltrare: ați umplut groapa cu apă și apa s-a scurs în 24 de ore?",
      en: "Infiltration test: you filled the pit with water. Did it drain away within 24 hours?",
      nl: "Infiltratietest: u heeft de put met water gevuld. Was het water binnen 24 uur weggezakt?",
    },
    failsOn: "no",
    memoRo: "test de infiltrare (o groapă, 24 h): apa se scurge",
  },
  {
    id: "drainOutlet",
    question: {
      ro: "Există un loc mai jos unde poate ieși drenul (pantă a terenului, șanț) sau loc pentru un puț de infiltrare la ≥ 3 m?",
      en: "Is there a lower place for the drain to discharge (slope, ditch) or room for a soakaway at ≥ 3 m?",
      nl: "Is er een lager punt waar de drain kan uitkomen (helling, sloot) of ruimte voor een infiltratieput op ≥ 3 m?",
    },
    failsOn: "no",
    memoRo: "ieșire pentru dren (pantă, șanț) sau puț de infiltrare la ≥ 3 m",
  },
  {
    id: "floodZone",
    question: {
      ro: "Terenul este într-o zonă inundabilă, în fund de vale sau pe un drum al apei de ploaie?",
      en: "Is the plot in a flood zone, at the bottom of a valley or on a rainwater path?",
      nl: "Ligt het perceel in een overstromingsgebied, op een dalbodem of op een regenwaterbaan?",
    },
    hint: {
      ro: "Verificați harta de inundabilitate (ANAR / Directiva Inundații) și întrebați vecinii.",
      en: "Check the flood map (ANAR / Floods Directive) and ask the neighbours.",
      nl: "Controleer de overstromingskaart (ANAR / Overstromingsrichtlijn) en vraag het de buren.",
    },
    failsOn: "yes",
    memoRo: "în afara zonei inundabile, a fundului de vale și a drumului apei de ploaie",
  },
  {
    id: "claySoil",
    question: {
      ro: "Solul este argilos (lut gras, apa băltește după ploaie)?",
      en: "Is the soil clay (heavy loam, water stands after rain)?",
      nl: "Is de grond kleiachtig (zware leem, water blijft staan na regen)?",
    },
    hint: {
      ro: "Pe argilă, varianta merge doar dacă drenul are ieșire spre aer liber.",
      en: "On clay the variant only works if the drain discharges to open air.",
      nl: "Op klei werkt deze variant alleen als de drain naar buiten afwatert.",
    },
    failsOn: "yes",
    memoRo: "tipul solului: pe argilă doar cu ieșire a drenului spre aer liber",
  },
  {
    id: "maintenance",
    question: {
      ro: "Acceptați întreținerea: curățați grătarul de la ușă, banda de pietriș și gurile de aerisire (frunze) de cel puțin 2 ori pe an?",
      en: "Do you accept the upkeep: clean the door grating, the gravel strip and the vents (leaves) at least twice a year?",
      nl: "Accepteert u het onderhoud: het rooster bij de deur, de grindstrook en de ventilatieopeningen (bladeren) minstens 2 keer per jaar reinigen?",
    },
    failsOn: "no",
    memoRo: "beneficiarul acceptă întreținerea (grătar, bandă de pietriș, guri de aerisire)",
  },
];

/** Does this one answer stop the sunk variant? Clay only does when the drain has no outlet. */
function fails(c: SiteCheck, a: SiteAnswers): boolean {
  if (a[c.id] !== c.failsOn) return false;
  if (c.id === "claySoil") return a.drainOutlet !== "yes";
  return true;
}

export interface SiteCheckResult {
  /** Every question answered. */
  complete: boolean;
  /** Checks that stop the sunk variant (in list order). */
  failed: SiteCheckId[];
  /** complete and nothing failed. */
  ok: boolean;
}

export function evaluateSiteChecks(a: SiteAnswers | undefined): SiteCheckResult {
  const ans = a ?? {};
  const failed = SITE_CHECKS.filter((c) => fails(c, ans)).map((c) => c.id);
  const complete = SITE_CHECKS.every((c) => ans[c.id] === "yes" || ans[c.id] === "no");
  return { complete, failed, ok: complete && failed.length === 0 };
}

/** Clean untrusted answers (localStorage, database, request body). */
export function normalizeSiteAnswers(raw: unknown): SiteAnswers {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: SiteAnswers = {};
  for (const c of SITE_CHECKS) {
    const v = o[c.id];
    if (v === "yes" || v === "no") out[c.id] = v;
  }
  return out;
}

export const SITE_CHECK_UI = {
  title: { ro: "Verificarea terenului (obligatorie pentru modulul jos îngropat)", en: "Site check (required for the low sunk module)", nl: "Terreincontrole (verplicht voor de lage verzonken module)" },
  intro: {
    ro: "Modulul jos îngropat stă cu 15 cm sub teren, într-o cuvă de pietriș drenată (săpătură ≈ 0,55 m, fără beton). Merge doar pe un teren care scurge apa. Răspundeți la toate întrebările înainte de comandă.",
    en: "The low sunk module sits 15 cm below ground in a drained gravel dish (≈ 0.55 m dig, no concrete). It only works on a site that drains. Answer every question before ordering.",
    nl: "De lage verzonken module staat 15 cm onder het maaiveld in een gedraineerde grindbak (≈ 0,55 m graven, geen beton). Dit werkt alleen op een terrein dat water afvoert. Beantwoord alle vragen vóór de bestelling.",
  },
  failed: {
    ro: "Terenul nu trece verificarea pentru modulul jos îngropat. Vă recomandăm modulul mediu (3,00 m, ~2,40 m liber, pe reazeme deasupra terenului; cu notificare).",
    en: "The site does not pass the check for the low sunk module. We recommend the medium module (3.00 m, ~2.40 m clear, on supports above ground; with a notification).",
    nl: "Het terrein voldoet niet aan de controle voor de lage verzonken module. We raden de middelhoge module aan (3,00 m, ~2,40 m vrij, op steunen boven het maaiveld; met een melding).",
  },
  passed: {
    ro: "Terenul trece verificarea. Un inginer confirmă detaliul bazei înainte de execuție.",
    en: "The site passes the check. An engineer confirms the base detail before building.",
    nl: "Het terrein voldoet. Een ingenieur bevestigt het funderingsdetail vóór de uitvoering.",
  },
} satisfies Record<string, LocalText>;
