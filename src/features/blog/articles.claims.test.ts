import { describe, expect, it } from "vitest";
import { BLOG_ARTICLES } from "./articles";
import { BLOG_ARTICLES_RO } from "./articles-ro";

/**
 * ModulCA has no built projects yet (Costin, 27 Dec 2026). An article must not
 * claim delivered projects, own statistics or partner networks. Change this
 * test only together with real, documented proof.
 */
const INVENTED = [
  /proiecte (livrate|urmarite|urmărite)/i,
  /projects (delivered|completed)|delivered projects/i,
  /sondaj intern|internal survey/i,
  /datelor? noastre|(according to|based on) our data/i,
  /retea de (verificatori|arhitecti|constructori)|network of/i,
  /ModulCA (works|partners) with|constructori certificati|certified builders/i,
  /in \d+% din cazuri|din cazuri\)/i,
  /primii 500/i,
];

describe("blog: no invented projects, data or partners", () => {
  it.each([...BLOG_ARTICLES_RO, ...BLOG_ARTICLES].map((a) => [a.slug, a] as const))("%s", (_slug, a) => {
    const text = [a.title, a.excerpt, ...a.sections.map((s) => `${s.heading ?? ""} ${s.body}`)].join("\n");
    for (const re of INVENTED) expect(text.match(re)?.[0], String(re)).toBeUndefined();
  });
});
