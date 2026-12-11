/**
 * 6.04 — public use-page copy: complete in RO / EN / NL, unique SEO meta,
 * honest (no energy claims, no prices) and consistent with the annex data.
 */
import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import ro from "@/i18n/messages/ro.json";
import nl from "@/i18n/messages/nl.json";
import { annexType } from "@/features/design/annex/annexTypes";
import { ANNEX_USES, USE_CASES } from "./uses";

const LOCALES = { ro, en, nl } as const;
type Node = string | { [k: string]: Node };

function leafKeys(node: Node, prefix = ""): string[] {
  if (typeof node === "string") return [prefix];
  return Object.entries(node).flatMap(([k, v]) => leafKeys(v, prefix ? `${prefix}.${k}` : k));
}
function leafValues(node: Node): string[] {
  return typeof node === "string" ? [node] : Object.values(node).flatMap(leafValues);
}
const showcase = (l: keyof typeof LOCALES) => LOCALES[l].showcase as unknown as Record<string, Node>;
const use = (l: keyof typeof LOCALES, slug: string) => (showcase(l).uses as Record<string, Record<string, string>>)[slug];

const ANNEX_KEYS = ["headline", "intro", "b1", "b2", "b3", "height", "route", "pkg", "q1", "a1", "q2", "a2", "q3", "a3"];

describe("use pages copy (6.04)", () => {
  it("has the same showcase keys in ro, en and nl", () => {
    const keys = leafKeys(showcase("ro")).sort();
    expect(leafKeys(showcase("en")).sort()).toEqual(keys);
    expect(leafKeys(showcase("nl")).sort()).toEqual(keys);
  });

  it.each(Object.keys(LOCALES) as (keyof typeof LOCALES)[])("%s: every use has a unique meta title and description", (l) => {
    const titles = USE_CASES.map((u) => use(l, u.slug)?.metaTitle);
    const descs = USE_CASES.map((u) => use(l, u.slug)?.metaDescription);
    expect(titles.every(Boolean), "meta title missing").toBe(true);
    expect(descs.every(Boolean), "meta description missing").toBe(true);
    expect(new Set(titles).size).toBe(USE_CASES.length);
    expect(new Set(descs).size).toBe(USE_CASES.length);
    for (const t of titles) expect(t!.length, t).toBeLessThanOrEqual(60);
    for (const d of descs) expect(d!.length, d).toBeLessThanOrEqual(160);
  });

  it.each(Object.keys(LOCALES) as (keyof typeof LOCALES)[])("%s: every E1 annex page has its full copy", (l) => {
    for (const u of ANNEX_USES) {
      const copy = use(l, u.slug);
      for (const k of ANNEX_KEYS) expect(copy?.[k], `${u.slug}.${k}`).toBeTruthy();
    }
  });

  it("covers every E1 annex type the app lets you design", () => {
    const kinds = new Set(ANNEX_USES.map((u) => u.annex));
    for (const k of ["gazebo", "summer-kitchen", "sauna", "shed-workshop", "garden-office", "artist-studio", "garden-lounge"] as const) {
      expect(kinds.has(k), k).toBe(true);
    }
  });

  it("recommends a height the annex type allows", () => {
    for (const u of ANNEX_USES) {
      expect(u.height, u.slug).toBeTruthy();
      if (annexType(u.annex!)?.lowModuleOk === false) expect(u.height, u.slug).not.toBe("low");
    }
  });

  it("makes no energy claims and quotes no prices", () => {
    for (const l of Object.keys(LOCALES) as (keyof typeof LOCALES)[]) {
      const text = [...leafValues(showcase(l).annexPage), ...ANNEX_USES.flatMap((u) => Object.values(use(l, u.slug)))].join("\n");
      expect(text).not.toMatch(/nzeb/i);
      expect(text).not.toMatch(/€|\bEUR\b|\blei\b|\bRON\b/);
    }
  });
});
