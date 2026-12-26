import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FINISH_LEVELS } from "@/shared/types";
import { getAllSlugs, type BlogArticle } from "./articles";
import { WALL_ARTICLE_EN, WALL_ARTICLE_NL, WALL_ARTICLE_RO } from "./articles-wall";
import { getLocalizedArticle } from "./locale";

const ALL = { ro: WALL_ARTICLE_RO, en: WALL_ARTICLE_EN, nl: WALL_ARTICLE_NL };
/** The kinds of parts, in order: a translation may change the words, not the structure. */
const shape = (a: BlogArticle) => a.sections.map((s) => (s.blocks ?? []).map((b) =>
  "table" in b ? `table ${b.table.rows.map((r) => r.length)}` : "list" in b ? `list ${b.list.length}` : Object.keys(b)[0]));
/** Numbers only, whatever the language writes between the digits. */
const tables = (a: BlogArticle) => a.sections.flatMap((s) => (s.blocks ?? []).flatMap((b) => ("table" in b ? [b.table] : [])));
const digits = (s: string) => s.replace(/\D/g, "");

describe("wall article", () => {
  it("each language gets its own version", () => {
    for (const lang of ["ro", "en", "nl"] as const) {
      const a = getLocalizedArticle(WALL_ARTICLE_RO.slug, lang);
      expect(a?.language).toBe(lang);
      expect(a?.title).toBe(ALL[lang].title);
      expect(a?.availableIn).toHaveLength(2);
    }
    expect(getAllSlugs()).toContain(WALL_ARTICLE_RO.slug); // sitemap
  });

  it("the versions have the same parts and the same numbers", () => {
    for (const a of [WALL_ARTICLE_EN, WALL_ARTICLE_NL]) {
      expect(shape(a)).toEqual(shape(WALL_ARTICLE_RO));
      expect(tables(a).map((t) => t.rows.map((r) => r.map(digits)))).toEqual(tables(WALL_ARTICLE_RO).map((t) => t.rows.map((r) => r.map(digits))));
    }
  });

  it("the prices are the ones in the price list, rounded to 100 €", () => {
    const shown = tables(WALL_ARTICLE_RO)[1].rows.at(-1)!.slice(1).map((c) => Number(digits(c)));
    expect(shown).toEqual(FINISH_LEVELS.map((f) => Math.round(f.pricePerModule / 100) * 100));
  });

  it("each language has its picture", () => {
    for (const lang of ["ro", "en", "nl"]) expect(existsSync(`public/images/blog/perete-25-cm-${lang}.png`), lang).toBe(true);
  });
});
