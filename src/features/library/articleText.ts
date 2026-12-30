/**
 * Texts around a library article (the articles themselves are written in English).
 * One list for the public article page and the library list, in RO, EN and NL.
 */
import type { Locale } from "@/i18n/config";
import { CATEGORY_DEFINITIONS } from "@/knowledge/_taxonomy";

type Text = Record<Locale, string>;

const CATEGORY: Record<string, Omit<Text, "en">> = {
  modulca: { ro: "Platforma ModulCA", nl: "Het platform ModulCA" },
  fundamentals: { ro: "Bazele arhitecturii", nl: "Grondbeginselen van architectuur" },
  history: { ro: "Istoria arhitecturii", nl: "Geschiedenis van de architectuur" },
  styles: { ro: "Stiluri de arhitectură", nl: "Bouwstijlen" },
  "neufert-standards": { ro: "Dimensiuni Neufert (organizarea spațiului)", nl: "Neufert-maten (ruimte-indeling)" },
  "biophilic-design": { ro: "Design apropiat de natură", nl: "Ontwerpen met de natuur" },
  regulations: { ro: "Reguli și norme de construire", nl: "Bouwregels en normen" },
  "modular-construction": { ro: "Construcții modulare", nl: "Modulair bouwen" },
  sustainability: { ro: "Sustenabilitate și energie", nl: "Duurzaamheid en energie" },
  "interior-design": { ro: "Design interior", nl: "Interieurontwerp" },
  "mep-systems": { ro: "Instalații", nl: "Installaties" },
  landscape: { ro: "Grădină și exterior", nl: "Tuin en buitenruimte" },
  "project-management": { ro: "Organizarea lucrării și costuri", nl: "Projectbeheer en kosten" },
  glossary: { ro: "Glosar de termeni", nl: "Begrippenlijst" },
  quiz: { ro: "Test: ce stil ți se potrivește", nl: "Test: welke stijl past bij je" },
  books: { ro: "Cărți și surse", nl: "Boeken en bronnen" },
  guides: { ro: "Ghiduri practice", nl: "Praktische gidsen" },
};

export function categoryLabel(id: string, lang: Locale): string {
  const en = CATEGORY_DEFINITIONS.find((c) => c.id === id)?.label ?? id;
  return lang === "en" ? en : CATEGORY[id]?.[lang] ?? en;
}

const LEVEL: Record<string, Text> = {
  beginner: { ro: "începător", en: "beginner", nl: "beginner" },
  intermediate: { ro: "mediu", en: "intermediate", nl: "gemiddeld" },
  advanced: { ro: "avansat", en: "advanced", nl: "gevorderd" },
};
export const levelLabel = (level: string, lang: Locale): string => LEVEL[level]?.[lang] ?? level;

const COUNTRY: Record<string, Omit<Text, "en">> = {
  BE: { ro: "Belgia", nl: "België" },
  DE: { ro: "Germania", nl: "Duitsland" },
  ES: { ro: "Spania", nl: "Spanje" },
  FR: { ro: "Franța", nl: "Frankrijk" },
  IT: { ro: "Italia", nl: "Italië" },
  NL: { ro: "Olanda", nl: "Nederland" },
  RO: { ro: "România", nl: "Roemenië" },
};
export const countryLabel = (code: string, name: string, lang: Locale): string => (lang === "en" ? name : COUNTRY[code]?.[lang] ?? name);

/**
 * Articles that still describe Law 50/1991, replaced by CATUC (Law 169/2026) on 25 Aug 2026. They carry a warning and
 * wait for the architect's review of the new text; until then search engines are asked not to list them.
 */
export const OLD_LAW_ARTICLES = ["ro-building-permit", "ro-urban-planning", "ro-modular-prefab-regulations", "building-permit-romania"];

export const ARTICLE_TEXT = {
  library: { ro: "Bibliotecă", en: "Library", nl: "Bibliotheek" },
  signUp: { ro: "Creează cont gratuit", en: "Sign up free", nl: "Gratis account maken" },
  readTime: { ro: "min de citit", en: "min read", nl: "min lezen" },
  updated: { ro: "Actualizat la", en: "Updated", nl: "Bijgewerkt op" },
  sources: { ro: "Surse:", en: "Sources:", nl: "Bronnen:" },
  inEnglish: {
    ro: "Articolul este în engleză. Îl poți întreba pe consultantul AI, în română, despre orice parte din el.",
    en: "",
    nl: "Dit artikel is in het Engels. Je kunt de AI-consultant in het Nederlands vragen stellen over elk deel ervan.",
  },
  oldLaw: {
    ro: "Articolul descrie legea veche. Pentru o anexă, regulile de acum sunt în calculator.",
    en: "This article describes the old law. For an annex, the calculator uses the current rules.",
    nl: "Dit artikel beschrijft de oude wet. Voor een bijgebouw gebruikt de calculator de huidige regels.",
  },
  oldLawLink: { ro: "Deschide calculatorul", en: "Open the calculator", nl: "Open de calculator" },
  continue: { ro: "Citește mai departe", en: "Continue reading", nl: "Lees verder" },
  gate: {
    ro: "Vezi 30% din articol. Cu un cont gratuit citești mai mult, iar cu Premium citești toate articolele.",
    en: "You are seeing 30% of this article. A free account shows more, and Premium opens every article.",
    nl: "Je ziet 30% van dit artikel. Met een gratis account lees je meer, met Premium lees je alle artikelen.",
  },
  words: { ro: "cuvinte", en: "words", nl: "woorden" },
  plans: { ro: "Vezi planurile", en: "See the plans", nl: "Bekijk de abonnementen" },
  askTitle: { ro: "Ai întrebări despre acest subiect?", en: "Questions about this topic?", nl: "Vragen over dit onderwerp?" },
  askText: {
    ro: "Consultantul AI îți răspunde pe baza bibliotecii. Răspunsurile sunt orientative.",
    en: "The AI consultant answers from the library. Its answers are a guide, not professional advice.",
    nl: "De AI-consultant antwoordt op basis van de bibliotheek. De antwoorden zijn een richtlijn, geen professioneel advies.",
  },
  ask: { ro: "Întreabă consultantul AI", en: "Ask the AI consultant", nl: "Vraag het de AI-consultant" },
  question: { ro: "Spune-mi despre", en: "Tell me about", nl: "Vertel me over" },
  related: { ro: "Articole legate", en: "Related articles", nl: "Verwante artikelen" },
  allArticles: { ro: "Toate articolele", en: "All articles", nl: "Alle artikelen" },
  pricing: { ro: "Prețuri", en: "Pricing", nl: "Prijzen" },
  home: { ro: "Pagina principală", en: "Home page", nl: "Startpagina" },
} satisfies Record<string, Text>;
