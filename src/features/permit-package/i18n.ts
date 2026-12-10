/** UI labels (RO + EN + NL). The documents themselves stay Romanian. */
import type { LocalText, PackageLevel } from "./types";

export const PACKAGE_UI = {
  download: { ro: "Descarcă pachetul P2 (PDF)", en: "Download the P2 package (PDF)", nl: "P2-pakket downloaden (PDF)" },
  generating: { ro: "Se generează…", en: "Generating…", nl: "Bezig met genereren…" },
  failed: {
    ro: "Pachetul nu s-a putut genera. Încearcă din nou.",
    en: "The package could not be generated. Please try again.",
    nl: "Het pakket kon niet worden gemaakt. Probeer het opnieuw.",
  },
  draftNote: {
    ro: "Ciornă generată automat — de verificat de arhitect. Documentele sunt în limba română (se depun la autorități românești).",
    en: "Automatically generated draft — to be checked by an architect. The documents are in Romanian (for Romanian authorities).",
    nl: "Automatisch gegenereerd concept — door een architect na te kijken. De documenten zijn in het Roemeens (voor Roemeense overheden).",
  },
} satisfies Record<string, LocalText>;

export const LEVEL_UI: Record<PackageLevel, LocalText> = {
  P0: { ro: "P0 Concept", en: "P0 Concept", nl: "P0 Concept" },
  P1: { ro: "P1 Terasă / pergolă fără formalități", en: "P1 Terrace / pergola, no formalities", nl: "P1 Terras / pergola, zonder formaliteiten" },
  P2: { ro: "P2 Anexă fără formalități", en: "P2 Annex, no formalities", nl: "P2 Bijgebouw, zonder formaliteiten" },
  P3: { ro: "P3 Notificare", en: "P3 Notification", nl: "P3 Melding" },
  P4: { ro: "P4 Autorizație de construire", en: "P4 Building permit", nl: "P4 Bouwvergunning" },
};

export function uiText(t: LocalText, locale: string): string {
  return locale === "ro" || locale === "nl" ? t[locale] : t.en;
}

/** 5.32: why a project needs the P4 building permit (UI; the PDF uses memoriuP4 P4_REASON_RO). */
export const P4_REASON_UI = {
  urban: { ro: "Terenul este în oraș: anexele fără acte și prin notificare sunt doar pentru mediul rural.", en: "The plot is in a town: no-formality and notification annexes are for rural areas only.", nl: "Het perceel ligt in een stad: bijgebouwen zonder formaliteiten of met melding gelden alleen op het platteland." },
  protected: { ro: "Terenul este în zonă protejată: e nevoie de autorizație și de avizul de cultură.", en: "The plot is in a protected zone: a permit and the heritage approval are needed.", nl: "Het perceel ligt in een beschermde zone: een vergunning en het erfgoedadvies zijn nodig." },
  metropolitan: { ro: "Satul este în zonă metropolitană: notificarea nu se aplică.", en: "The village is in a metropolitan area: notification does not apply.", nl: "Het dorp ligt in een grootstedelijk gebied: melding is niet van toepassing." },
  area: { ro: "Anexele depășesc 50 m² cumulat.", en: "The annexes exceed 50 m² in total.", nl: "De bijgebouwen zijn samen groter dan 50 m²." },
  extravilan: { ro: "Terenul este în afara intravilanului: certificatul de urbanism decide dacă se poate construi.", en: "The plot is outside the built-up area: the urbanism certificate decides whether building is allowed.", nl: "Het perceel ligt buiten de bebouwde kom: het stedenbouwkundig attest beslist of bouwen mag." },
  "site-unknown": { ro: "Datele terenului nu sunt complete: certificatul de urbanism confirmă traseul.", en: "The site data are incomplete: the urbanism certificate confirms the route.", nl: "De perceelgegevens zijn onvolledig: het stedenbouwkundig attest bevestigt de procedure." },
} satisfies Record<string, LocalText>;
