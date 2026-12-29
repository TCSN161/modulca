import { describe, expect, it } from "vitest";
import { getAllLocalizedSlugs, getLocalizedArticle, getLocalizedArticles, HIDDEN_SLUGS } from "./locale";

describe("hidden blog articles", () => {
  it("are nowhere: not in the list, not at their address, not in the sitemap", () => {
    for (const locale of ["ro", "en", "nl"] as const) {
      expect(getLocalizedArticles(locale).filter((a) => HIDDEN_SLUGS.has(a.slug))).toEqual([]);
      for (const slug of HIDDEN_SLUGS) expect(getLocalizedArticle(slug, locale)).toBeUndefined();
    }
    expect(getAllLocalizedSlugs().filter((s) => HIDDEN_SLUGS.has(s))).toEqual([]);
  });

  it("visible articles give no prices, savings or build times", () => {
    for (const a of getLocalizedArticles("en")) {
      if (a.slug === "container-or-timber-module") continue; // its figures have sources
      const text = [a.title, a.excerpt, ...a.sections.map((s) => s.body)].join(" ");
      expect(text.match(/€\s?\d|\d+\s?%|\d+-\d+ (weeks|months|years)/)?.[0], a.slug).toBeUndefined();
    }
  });

  it("the other articles stay", () => {
    expect(getLocalizedArticles("ro").map((a) => a.slug).sort()).toEqual(getAllLocalizedSlugs().sort());
    expect(getLocalizedArticles("ro").length).toBeGreaterThan(5);
  });
});
