/**
 * 5.34 — package page per level (RO + EN + NL). The page shows the level the
 * project needs (levels.ts levelForSite: P2 / P3 / P4). Only P2 is on sale;
 * P3 and P4 show a "coming soon" state with what the package contains.
 */
import type { GeneratedLevel } from "../levels";
import type { LocalText } from "../types";

export const LEVEL_TITLE: Record<GeneratedLevel, LocalText> = {
  P2: { ro: "Pachetul P2 — anexă fără formalități", en: "Package P2 — annex with no formalities", nl: "Pakket P2 — bijgebouw zonder formaliteiten" },
  P3: { ro: "Pachetul P3 — anexă prin notificare", en: "Package P3 — annex by notification", nl: "Pakket P3 — bijgebouw met melding" },
  P4: { ro: "Pachetul P4 — autorizație de construire", en: "Package P4 — building permit", nl: "Pakket P4 — bouwvergunning" },
};

export const LEVEL_INTRO: Record<"P3" | "P4", LocalText> = {
  P3: {
    ro: "Proiectul tău are nevoie de notificare la primărie (art. 294 CATUC): modul mediu sau înalt, peste 20 m² sau cu fundație. Documentația este semnată de proiectanți.",
    en: "Your project needs a notification to the town hall (art. 294 CATUC): medium or tall module, over 20 m² or with a foundation. The documentation is signed by designers.",
    nl: "Je project heeft een melding bij het gemeentehuis nodig (art. 294 CATUC): middelhoge of hoge module, meer dan 20 m² of met fundering. De documentatie wordt door ontwerpers ondertekend.",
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
    ro: "Pachetul acesta nu este încă de vânzare. Îl pregătim împreună cu arhitectul partener.",
    en: "This package is not on sale yet. We are preparing it with our partner architect.",
    nl: "Dit pakket is nog niet te koop. We bereiden het voor met onze partnerarchitect.",
  },
  dossierHint: {
    ro: "Poți completa de pe acum dosarul de mai sus: datele rămân salvate.",
    en: "You can already fill in the dossier above: the data stays saved.",
    nl: "Je kunt het dossier hierboven al invullen: de gegevens blijven bewaard.",
  },
  contains: { ro: "Ce va conține pachetul", en: "What the package will contain", nl: "Wat het pakket zal bevatten" },
  why: { ro: "De ce nu se încadrează la P2", en: "Why it does not fit P2", nl: "Waarom het niet onder P2 valt" },
  lowerHint: {
    ro: "Vrei pachetul fără formalități (P2)? Alege modulul jos (cel mult 2,5 m), sub 20 m², fără fundație de beton, în mediul rural.",
    en: "Want the package without formalities (P2)? Choose the low module (at most 2.5 m), under 20 m², without a concrete foundation, in a rural area.",
    nl: "Wil je het pakket zonder formaliteiten (P2)? Kies de lage module (hoogstens 2,5 m), onder 20 m², zonder betonnen fundering, in landelijk gebied.",
  },
} satisfies Record<string, LocalText>;
