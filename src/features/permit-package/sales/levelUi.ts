/**
 * 5.34 — package page per level (RO + EN + NL). The page shows the level the
 * project needs (levels.ts levelForSite: P2 / P3 / P4). Only P2 is on sale;
 * P3 and P4 show a "coming soon" state with what the package contains.
 */
import type { GeneratedLevel } from "../levels";
import type { LocalText } from "../types";
import { SALES_UI } from "./i18n";

export const LEVEL_TITLE: Record<GeneratedLevel, LocalText> = {
  P2: { ro: "Dosarul anexei: fără formalități", en: "Annex file: no formalities", nl: "Dossier bijgebouw: zonder formaliteiten" },
  P3: { ro: "Dosarul anexei: cu notificare", en: "Annex file: with a notification", nl: "Dossier bijgebouw: met een melding" },
  P4: { ro: "Dosarul: cu autorizație de construire", en: "File: with a building permit", nl: "Dossier: met een bouwvergunning" },
};

export const LEVEL_INTRO: Record<GeneratedLevel, LocalText> = {
  P2: SALES_UI.pageIntro,
  P3: {
    ro: "Proiectul tău are nevoie de notificare la primărie (art. 294 CATUC): modul mediu sau înalt, peste 20 m², cu fundație sau o folosință pe care legea nu o numește la cele fără formalități. Documentația este semnată de proiectanți.",
    en: "Your project needs a notification to the town hall (art. 294 CATUC): medium or tall module, over 20 m², with a foundation, or a use the law does not name among those without formalities. The documentation is signed by designers.",
    nl: "Je project heeft een melding bij het gemeentehuis nodig (art. 294 CATUC): middelhoge of hoge module, meer dan 20 m², met fundering, of een gebruik dat de wet niet noemt bij de vergunningsvrije. De documentatie wordt door ontwerpers ondertekend.",
  },
  P4: {
    ro: "Proiectul tău are nevoie de autorizație de construire: zonă urbană, zonă protejată, zonă metropolitană, peste 50 m² sau extravilan. Traseul: certificat de urbanism → avize → PAC (fostul DTAC) → autorizație.",
    en: "Your project needs a building permit: urban area, protected zone, metropolitan area, over 50 m² or outside the built-up area. The route: planning certificate → approvals → PAC (formerly DTAC) → permit.",
    nl: "Je project heeft een bouwvergunning nodig: stedelijk gebied, beschermd gebied, metropolitaan gebied, meer dan 50 m² of buiten de bebouwde kom. De route: stedenbouwkundig attest → adviezen → PAC (voorheen DTAC) → vergunning.",
  },
};

export const SOON_UI = {
  badge: { ro: "În curând", en: "Coming soon", nl: "Binnenkort" },
  text: {
    ro: "Dosarul acesta nu este încă în vânzare. Îl pregătim împreună cu arhitectul partener.",
    en: "This package is not on sale yet. We are preparing it with our partner architect.",
    nl: "Dit pakket is nog niet te koop. We bereiden het voor met onze partnerarchitect.",
  },
  dossierHint: {
    ro: "Poți completa de pe acum dosarul de mai sus: datele rămân salvate.",
    en: "You can already fill in the dossier above: the data stays saved.",
    nl: "Je kunt het dossier hierboven al invullen: de gegevens blijven bewaard.",
  },
  contains: { ro: "Ce va conține dosarul", en: "What the file will contain", nl: "Wat het dossier zal bevatten" },
  why: { ro: "De ce nu se poate fără formalități", en: "Why it cannot go without formalities", nl: "Waarom het niet zonder formaliteiten kan" },
  lowerHint: {
    ro: "Vrei fără formalități? Merge doar pentru folosințele numite de lege (de exemplu magazie, bucătărie de vară). Alege modulul jos (cel mult 2,5 m), sub 20 m², fără fundație de beton, în mediul rural.",
    en: "Want no formalities? It works only for the uses the law names (for example a shed or a summer kitchen). Choose the low module (at most 2.5 m), under 20 m², without a concrete foundation, in a rural area.",
    nl: "Wil je zonder formaliteiten? Dat kan alleen voor gebruik dat de wet noemt (bijvoorbeeld een schuur of zomerkeuken). Kies de lage module (hoogstens 2,5 m), onder 20 m², zonder betonnen fundering, in landelijk gebied.",
  },
} satisfies Record<string, LocalText>;
