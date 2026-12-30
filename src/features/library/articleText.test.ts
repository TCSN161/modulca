// @vitest-environment node
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { ARTICLES, REGIONS } from "@/knowledge/_index";
import { ARTICLE_TEXT, OLD_LAW_ARTICLES, categoryLabel, countryLabel, levelLabel } from "./articleText";

describe("library article texts", () => {
  it("every category, level and country has a Romanian and a Dutch name", () => {
    for (const c of new Set(ARTICLES.map((a) => a.category))) {
      expect(categoryLabel(c, "en"), c).not.toBe(c);
      for (const l of ["ro", "nl"] as const) expect(categoryLabel(c, l), `${c} ${l}`).not.toBe(categoryLabel(c, "en"));
    }
    for (const d of new Set(ARTICLES.map((a) => a.difficulty))) expect(levelLabel(d, "ro"), d).not.toBe(d);
    for (const r of REGIONS) expect(countryLabel(r.code, r.name, "ro"), r.code).not.toBe(r.name);
  });

  it("the page texts exist in the three languages", () => {
    for (const [k, t] of Object.entries(ARTICLE_TEXT)) expect(!!t.ro && !!t.nl && (!!t.en || k === "inEnglish"), k).toBe(true);
  });

  it("the old-law list is exactly the published articles that carry the warning, and they are not in the sitemap", () => {
    const withWarning = ARTICLES.filter((a) => {
      const p = `src/knowledge/${a.filePath}`;
      return a.filePath && existsSync(p) && readFileSync(p, "utf8").includes("descrie încă legea veche");
    }).map((a) => a.id);
    expect(withWarning.sort()).toEqual([...OLD_LAW_ARTICLES].sort());
    const urls = sitemap().map((p) => p.url);
    for (const id of OLD_LAW_ARTICLES) expect(urls).not.toContain(`https://www.modulca.eu/library/${id}`);
    expect(urls.filter((u) => u.includes("/library/")).length).toBeGreaterThan(200);
  });
});
