import { describe, expect, it } from "vitest";
import en from "./messages/en.json";
import nl from "./messages/nl.json";
import ro from "./messages/ro.json";

/** Answers that were wrong on the site until 29 Dec 2026: keep them out. */
describe.each(Object.entries({ ro, en, nl }))("questions page, %s", (_, m) => {
  const { modules, ai, permits } = m.faq.groups;

  it("names no AI engine: the list changes, the privacy page keeps it", () => {
    expect(ai.q1.answer).not.toMatch(/DALL|Imagen|Runway|Llama|GPT|Leonardo|Claude/);
  });

  it("says that texts for the AI reach a provider", () => {
    expect(ai.q2.answer).toMatch(/furnizorul|provider|aanbieder/);
    expect(ai.q2.answer).not.toMatch(/niciodată|never|nooit/);
  });

  it("gives the permit terms of Law 169/2026 (art. 264, 273, 309), not of the repealed law", () => {
    expect(permits.q2.answer).toContain("169/2026");
    expect(permits.q2.answer).toMatch(/PAC/);
    expect(permits.q2.answer).not.toMatch(/12 (luni|months|maanden)/);
  });

  it("gives the real sizes and the truck width", () => {
    expect(modules.q1.answer).toMatch(/2[.,]55 m/);
    expect(modules.q2.answer).toMatch(/5[.,]75 × 3 m/);
    expect(modules.q2.answer).toMatch(/8[.,]5 × 3 m/);
  });
});
