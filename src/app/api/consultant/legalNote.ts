/**
 * Safety net for permit answers: free engines may be cut off by the length limit before
 * they write the disclaimer, so the server adds it (seen live, 29 Dec 2026).
 */
import { isCatucQuestion } from "./catucFacts";

const NOTE = {
  ro: "*Informativ, nu consultanță juridică. Verificați certificatul de urbanism al terenului și consultați un arhitect cu drept de semnătură.*",
  en: "*Informational only, not legal advice. Check the urbanism certificate for your plot and consult an architect with signing rights.*",
  nl: "*Alleen ter informatie, geen juridisch advies. Controleer het stedenbouwkundig certificaat van het perceel en raadpleeg een architect met tekenbevoegdheid.*",
};

const HAS_NOTE = /consultan[țţt][ăa] juridic|legal advice|juridisch advies/i;

function languageOf(text: string): keyof typeof NOTE {
  if (/[ășțşţ]|\b(este|pentru|sau|dac[aă])\b/i.test(text)) return "ro";
  if (/\b(het|een|voor|niet|vergunning)\b/i.test(text)) return "nl";
  return "en";
}

/** Drops the unfinished sentence at the end of an answer cut by the length limit. */
export function dropUnfinishedEnd(text: string): string {
  const t = text.trimEnd();
  let end = 0;
  // A sentence end is . ! ? (with closing marks) before a capital, a new line or the end; "art. 299" is not one.
  for (const m of t.matchAll(/[.!?][*_)”"]*(?=\s+[*_„"“]*\p{Lu}|\s*\n|$)/gu)) end = m.index + m[0].length;
  return end > t.length / 2 ? t.slice(0, end) : t + "…";
}

/** Adds the disclaimer to an answer about permits when the engine left it out. */
export function withLegalNote(question: string, reply: string): string {
  if (!isCatucQuestion(question) || HAS_NOTE.test(reply)) return reply;
  return `${reply}\n\n${NOTE[languageOf(reply)]}`;
}
