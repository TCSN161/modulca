import { expect, it } from "vitest";
import { CONTAINER_ARTICLE } from "./article-container";
import { getLocalizedArticle } from "./locale";

it("the container article is served in the visitor's language, with the same parts in each", () => {
  const n = CONTAINER_ARTICLE.ro.sections.length;
  for (const l of ["ro", "en", "nl"] as const) {
    const a = getLocalizedArticle("container-or-timber-module", l);
    expect(a?.language).toBe(l);
    expect(a?.sections).toHaveLength(n);
    // plain paragraphs only: the page does not render markdown
    expect(a?.sections.map((s) => s.body).join("\n")).not.toMatch(/\*\*|^\||^#/m);
  }
});
