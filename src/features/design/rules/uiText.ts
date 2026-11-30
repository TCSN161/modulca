/**
 * A1 (5.10): UI strings for the rule warnings panel and the preset picker.
 * Kept next to the rules (RO / EN / NL day 1) instead of the shared message
 * files, so this feature does not touch the high-traffic locale JSONs.
 */
import type { Dir, LocalText, Severity } from "./types";

export type UiLocale = keyof LocalText;
export const uiLocale = (l: string): UiLocale => (l === "ro" || l === "nl" ? l : "en");

export const RULE_UI = {
  title: { ro: "Verificare amenajare", en: "Layout check", nl: "Indelingscontrole" },
  draft: { ro: "ciornă", en: "draft", nl: "concept" },
  draftHint: {
    ro: "Reguli în lucru, nerevizuite încă de arhitect. Doar avertizează, nu blochează.",
    en: "Draft rules, not yet reviewed by an architect. They warn, they never block.",
    nl: "Conceptregels, nog niet door een architect gecontroleerd. Ze waarschuwen alleen.",
  },
  clean: { ro: "Nicio problemă găsită.", en: "No issues found.", nl: "Geen problemen gevonden." },
  measured: { ro: "măsurat", en: "measured", nl: "gemeten" },
  needed: { ro: "necesar", en: "needed", nl: "nodig" },
  hiddenPresets: {
    ro: "ascunse: au nevoie de perete plin pe",
    en: "hidden: they need a solid wall on",
    nl: "verborgen: ze hebben een dichte muur nodig aan",
  },
  noneFit: {
    ro: "Niciun aranjament nu se potrivește cu pereții acestui modul (ferestre / laturi deschise). Le arătăm pe toate; vezi avertismentele.",
    en: "No layout fits this module's walls (windows / open sides). All are shown; see the warnings.",
    nl: "Geen indeling past bij de muren van deze module (ramen / open zijden). Alle worden getoond; zie de waarschuwingen.",
  },
} satisfies Record<string, LocalText>;

export const SEVERITY_TEXT: Record<Severity, LocalText> = {
  block: { ro: "Problemă", en: "Problem", nl: "Probleem" },
  warn: { ro: "Atenție", en: "Warning", nl: "Let op" },
  recommend: { ro: "Sfat", en: "Tip", nl: "Tip" },
};

export const DIR_TEXT: Record<Dir, LocalText> = {
  north: { ro: "nord", en: "north", nl: "noord" },
  east: { ro: "est", en: "east", nl: "oost" },
  south: { ro: "sud", en: "south", nl: "zuid" },
  west: { ro: "vest", en: "west", nl: "west" },
};
