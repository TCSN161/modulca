import { describe, expect, it } from "vitest";
import { TERMS, TERMS_SECTIONS } from "./content";

const shape = (lines: string[]) => lines.map((l) => (/^[-~] /.test(l) ? l[0] : "p") + (l.match(/\*\*/g) ?? []).length);
const numbers = (lines: string[]) =>
  [...new Set(lines.join(" ").match(/\d+/g) ?? [])].sort();

describe("terms of use", () => {
  it("has the same structure and the same numbers in RO, EN and NL", () => {
    for (const id of TERMS_SECTIONS) {
      for (const locale of ["ro", "nl"]) {
        expect(shape(TERMS[locale][id]), `${locale} ${id}`).toEqual(shape(TERMS.en[id]));
        expect(numbers(TERMS[locale][id]), `${locale} ${id}`).toEqual(numbers(TERMS.en[id]));
      }
    }
  });

  it("promises no certified builders and no closed EU dispute platform", () => {
    const all = JSON.stringify(TERMS).toLowerCase();
    expect(all).not.toMatch(/certified builder|constructori certifica|gecertificeerde/);
    expect(all).not.toContain("consumers/odr");
  });
});
