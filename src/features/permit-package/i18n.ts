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
