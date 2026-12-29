/** Country a question is about, from its words; null when it names none. */
import { expandQuery } from "../queryExpansion";

const REGION_HINTS: Record<string, string[]> = {
  RO: ["romania", "bucuresti", "bucharest", "cluj", "timisoara", "autorizatie", "certificat", "urbanism", "p100", "c107", "np i7"],
  NL: ["netherlands", "dutch", "holland", "nederland", "olanda", "amsterdam", "rotterdam", "den haag", "utrecht", "bouwbesluit", "bbl", "omgevingswet", "beng", "kadaster", "waterschap", "kwaliteitsborger", "flexwonen"],
  DE: ["germany", "german", "deutschland", "berlin", "munich", "munchen", "hamburg", "frankfurt", "bauordnung", "mbo", "geg", "enev", "din 4102", "din 18040", "din 4109", "bebauungsplan", "grundbuch", "kfw"],
  FR: ["france", "french", "franta", "paris", "lyon", "marseille", "re2020", "rt2012", "avis technique", "dtu", "permis de construire", "cadastre", "plu", "urbanisme"],
  BE: ["belgium", "belgian", "belgique", "belgia", "brussels", "bruxelles", "flanders", "wallonia", "epb", "peb", "nbn", "stedenbouwkundig"],
  ES: ["spain", "spanish", "spania", "madrid", "barcelona", "catastro", "cte", "ncse"],
  IT: ["italy", "italian", "italia", "milan", "catasto", "ntc"],
  EU: ["european", "eurocode", "epbd", "ce marking", "cpr"],
};

/** Hints match at the start of a word, short ones only as a whole word ("plu" is not "plumbing", "paris" is not "comparison"). */
const PATTERNS = Object.entries(REGION_HINTS).flatMap(([region, hints]) =>
  hints.map((h) => ({ region, size: h.length, re: new RegExp(`\\b${h}${h.length <= 5 ? "\\b" : ""}`) })));

export function detectRegion(question: string): string | null {
  const q = expandQuery(question);
  const score = new Map<string, number>();
  for (const { region, size, re } of PATTERNS) if (re.test(q)) score.set(region, (score.get(region) ?? 0) + size);
  let best: string | null = null;
  for (const [r, v] of score) if (best === null || v > score.get(best)!) best = r;
  return best;
}
