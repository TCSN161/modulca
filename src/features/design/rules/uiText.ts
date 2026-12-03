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
  needsSolidWall: {
    ro: "Nu se potrivește: are nevoie de perete plin (fără fereastră sau deschidere) la",
    en: "Does not fit: needs a solid wall (no window or opening) on the",
    nl: "Past niet: heeft een dichte muur nodig (zonder raam of opening) aan",
  },
} satisfies Record<string, LocalText>;

export const ROTATE_UI = {
  button: { ro: "Rotește 90°", en: "Rotate 90°", nl: "Draai 90°" },
  hint: {
    ro: "Rotește tot mobilierul camerei; pereții, ușile și ferestrele rămân pe loc.",
    en: "Turns all the furniture in the room; walls, doors and windows stay put.",
    nl: "Draait alle meubels in de kamer; muren, deuren en ramen blijven staan.",
  },
  suggestion: {
    ro: "La {angle} se potrivește mai bine cu pereții.",
    en: "At {angle} it fits the walls better.",
    nl: "Op {angle} past het beter bij de muren.",
  },
  apply: { ro: "Aplică", en: "Apply", nl: "Toepassen" },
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
