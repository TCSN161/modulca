import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/knowledge/_index";
import { buildRAGContext, getLocalAnswer } from "../engine";
import { toLibraryWords } from "./glossary";
import { PROBES } from "./probeQuestions";
import { detectRegion } from "./region";
import { MAX_SECTION_CHARS, getIndex, splitSections } from "./sections";
import { questionWords } from "./words";

const PREMIUM = [4, 6000] as const;
const FREE = [2, 2000] as const;

async function reached(set: "tune" | "check", [articles, chars]: readonly [number, number]) {
  let n = 0;
  for (const p of PROBES.filter((x) => x.set === set)) if (p.fact.test((await buildRAGContext(p.q, articles, chars)).context)) n++;
  return n;
}

describe("library search by section", () => {
  it("every probe fact is still in the library", async () => {
    const { bodies } = await getIndex();
    const all = [...bodies.values()].join("\n");
    for (const p of PROBES) expect(p.fact.test(all), p.q).toBe(true);
  });

  // Before (27 Dec 2026, titles + tags, first lines only): Premium 1 of 20 and 1 of 10, free 0.
  it("the answer reaches the model for at least 18 of 20 and 9 of 10 probe questions (Premium)", async () => {
    expect(await reached("tune", PREMIUM)).toBeGreaterThanOrEqual(18);
    expect(await reached("check", PREMIUM)).toBeGreaterThanOrEqual(9);
  });

  it("the free depth also gets most answers", async () => {
    expect((await reached("tune", FREE)) + (await reached("check", FREE))).toBeGreaterThanOrEqual(18);
  });

  it("keeps the limits of each plan", async () => {
    for (const [articles, chars] of [FREE, PREMIUM, [6, 12000] as const]) for (const p of PROBES.slice(0, 8)) {
      const r = await buildRAGContext(p.q, articles, chars);
      expect(r.articlesUsed.length).toBeLessThanOrEqual(articles);
      const body = r.context.split("## Relevant Book References")[0];
      expect(body.length).toBeLessThanOrEqual(chars + 700); // titles and separators
    }
  });

  it("cuts at headings, repeats the table header and leaves the reference lists out", () => {
    const row = (i: number) => `| item ${i} | ${"x".repeat(60)} |`;
    const table = ["| Name | Value |", "|---|---|", ...Array.from({ length: 40 }, (_, i) => row(i))].join("\n");
    const s = splitSections(`# Title\nIntro.\n\n## Costs\n${table}\n\n### Detail\nText.\n\n## References\n- A book`);
    expect(s.map((x) => x.heading)).toEqual(["Title", ...s.filter((x) => x.heading === "Costs").map(() => "Costs"), "Costs › Detail"]);
    const costs = s.filter((x) => x.heading === "Costs");
    expect(costs.length).toBeGreaterThan(1);
    for (const c of costs) {
      expect(c.text.startsWith("| Name | Value |\n|---|---|")).toBe(true);
      expect(c.text.length).toBeLessThanOrEqual(MAX_SECTION_CHARS + 80);
    }
    for (let i = 0; i < 40; i++) expect(costs.filter((c) => c.text.includes(`| item ${i} |`)).length).toBe(1);
  });

  it("indexes every article that has text", async () => {
    const { sections, bodies } = await getIndex();
    const seen = new Set(sections.map((s) => s.article.id));
    for (const a of ARTICLES) if ((bodies.get(a.id) ?? "").length > 0) expect(seen.has(a.id), a.id).toBe(true);
  });

  it("marks articles written under the old law", async () => {
    const r = await buildRAGContext("Ce documente cere DTAC după Legea 50/1991?", ...PREMIUM);
    expect(r.context).toContain("PRE-CATUC CONTENT");
  });

  it("falls back to the platform overview when nothing matches, and to the menu offline", async () => {
    expect((await buildRAGContext("xyzzy", ...PREMIUM)).articlesUsed).toContain("modulca-platform");
    expect(await getLocalAnswer("xyzzy")).toContain("I can help with");
    expect(await getLocalAnswer("Ce adâncime are fundația?")).toContain("Knowledge Library");
  });
});

describe("question words", () => {
  it("translates Romanian and Dutch building words, with endings", () => {
    expect(toLibraryWords("gardul")).toContain("fence");
    expect(toLibraryWords("gradina")).toContain("garden");
    expect(toLibraryWords("usile")).toEqual(["door"]);
    expect(toLibraryWords("fundering")).toContain("foundation");
    expect(toLibraryWords("xyzzy")).toEqual([]);
  });

  it("does not translate a word the library already uses", () => {
    expect([...questionWords("garden dust", () => true).keys()]).toEqual(["garden", "dust"]);
  });
});

describe("detectRegion", () => {
  it("finds the country and ignores parts of other words", () => {
    expect(detectRegion("Do I need a permit in Spain?")).toBe("ES");
    expect(detectRegion("Ce spune legea în Olanda?")).toBe("NL");
    expect(detectRegion("Autorizație la Cluj")).toBe("RO");
    expect(detectRegion("comparison of plumbing in timber houses")).toBeNull();
  });
});
