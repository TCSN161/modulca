/** Words of a text or question for the library search: lowercase, no diacritics, no filler words, English plural removed. */
import { normalizeQuery } from "../queryExpansion";
import { toLibraryWords } from "./glossary";

const FILLER = new Set((
  "the and for are with that this from what which how much many does should must need needs can will have has into when where your you our not than then " +
  "its per any all one use used also only between about there their them they was were been would could who why get " +
  "care ce cat cata cati cate cum cand unde este sunt sau din pentru prin mai mult multa multe trebuie are au aiba poate pot poti sa se si la de pe cu un una unui unei " +
  "imi iti isi ii le lui lor meu mea mele tau ta fie fi bine intre fata despre daca nu da sub peste fac faci face facut jur jurul evit vreau am ai avem nevoie cel cea cei cele acest aceasta asta " +
  "een het van voor met dat die wat hoe moet mag kan zijn niet naar bij welke hoeveel"
).split(" ").map(normalizeQuery));

/** Light English stemming, the same on both sides, so "walls" finds "wall" and "heating" finds "heat". */
export function stem(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

const split = (text: string) => normalizeQuery(text).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !FILLER.has(w));

export const textWords = (text: string): string[] => split(text).map(stem);

/**
 * Question words → weight, with the library words of a Romanian / Dutch term.
 * `isEnglish` = the word is already common in the library, so it is not
 * translated: "garden" is not "gard" (fence), "dust" is not "duș" (shower).
 */
export function questionWords(question: string, isEnglish: (word: string) => boolean = () => false): Map<string, number> {
  const out = new Map<string, number>();
  const put = (w: string, v: number) => out.set(w, Math.max(out.get(w) ?? 0, v));
  for (const w of split(question)) {
    put(stem(w), 1);
    const lib = isEnglish(stem(w)) ? [] : toLibraryWords(w);
    for (const x of lib) put(stem(x), lib.length > 2 ? 0.6 : 0.8);
  }
  return out;
}
