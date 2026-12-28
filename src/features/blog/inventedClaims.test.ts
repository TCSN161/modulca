// @vitest-environment node
// ModulCA has no built building, no paying client and no review yet (23 Dec 2026).
// Blog, library and portfolio texts must not say otherwise, nor promise features
// that do not run (features/pricing/planFeatures.ts lists what is not built).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BLOG_ARTICLES } from "./articles";
import { BLOG_ARTICLES_RO } from "./articles-ro";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { FALLBACK_PROJECTS } from "@/features/portfolio/service";

const INVENTED = new RegExp(
  [
    "sondaj intern", "proiecte livrate", "proiecte urmarite", "din cazuri", "retea de verificatori",
    "echipa noastra juridica", "15 motoare", "DTAC-ready", "format DWG", "PDF or DWG",
    "network of OAR", "partner network", "Market Research", "Installation Manual", "Project Data 20",
    "white-label", "client dashboard", "quality passport", "partner factories",
    "Real modular homes", "Case modulare reale", "Echte modulaire", "certified builders",
    "constructori certificați", "gecertificeerde bouwers", "Built with ModulCA", "Gebouwd met ModulCA",
  ].join("|"),
  "i",
);

const text = (a: { title: string; excerpt: string; sections: { heading?: string; body: string }[] }) =>
  [a.title, a.excerpt, ...a.sections.flatMap((s) => [s.heading ?? "", s.body])].join("\n");

function libraryFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return libraryFiles(p);
    // drafts (*.new.md) are not published
    return e.name.endsWith(".md") && !e.name.endsWith(".new.md") ? [p] : [];
  });
}

describe("no invented claims", () => {
  it.each([...BLOG_ARTICLES, ...BLOG_ARTICLES_RO].map((a) => [a.slug, a] as const))("blog: %s", (_s, a) => {
    expect(text(a)).not.toMatch(INVENTED);
  });

  it("library articles", () => {
    const hits = libraryFiles(path.join(process.cwd(), "src/knowledge"))
      .filter((f) => INVENTED.test(fs.readFileSync(f, "utf8")))
      .map((f) => path.relative(process.cwd(), f));
    expect(hits).toEqual([]);
  });

  it.each([["ro", ro], ["en", en], ["nl", nl]])("%s: portfolio texts", (_l, m) => {
    expect(JSON.stringify(m.portfolio)).not.toMatch(INVENTED);
  });

  it("portfolio fallback: concepts only, no place, cost, build time or highlights", () => {
    for (const p of FALLBACK_PROJECTS) {
      expect([p.location, p.estimatedCostEur, p.assemblyDurationDays, p.highlights.length, p.heroImageUrl]).toEqual(["", 0, 0, 0, ""]);
    }
  });
});
