// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { dropUnfinishedEnd, withLegalNote } from "./legalNote";
import { ALL_PROVIDERS, runProvider } from "./providers";

afterEach(() => vi.unstubAllGlobals());

describe("legal note on permit answers", () => {
  const q = "Am nevoie de autorizație pentru o anexă?";

  it("is added once, in the language of the answer", () => {
    const ro = withLegalNote(q, "Depinde dacă terenul este la sat.");
    expect(ro).toContain("nu consultanță juridică");
    expect(withLegalNote(q, ro)).toBe(ro);
    expect(withLegalNote("Do I need a building permit?", "It depends on the locality.")).toContain("not legal advice");
    expect(withLegalNote("Heb ik een building permit nodig?", "Dat hangt af van het perceel.")).toContain("geen juridisch advies");
  });

  it("replaces a copied note in the wrong language", () => {
    const en = withLegalNote("Do I need a building permit?", "It depends.").split("\n\n")[1];
    const fixed = withLegalNote(q, `Depinde dacă terenul este la sat.\n\n${en}`);
    expect(fixed).toContain("nu consultanță juridică");
    expect(fixed).not.toContain("legal advice");
  });

  it("is not added to other questions", () => {
    expect(withLegalNote("Minimum bedroom size?", "9 m².")).toBe("9 m².");
  });
});

describe("answers cut by the length limit", () => {
  it("lose only the unfinished sentence", () => {
    expect(dropUnfinishedEnd("Prima regulă, din art. 299, este clară.\n\nA doua, din art. 294, spune")).toBe("Prima regulă, din art. 299, este clară.");
    expect(dropUnfinishedEnd("O singură propoziție fără")).toBe("O singură propoziție fără…");
  });

  it("are trimmed when the engine reports it, and the free engine thinks briefly", async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ choices: [{ finish_reason: "length", message: { content: "This part is complete. This is" } }] }));
    vi.stubGlobal("fetch", fetchMock);
    const r = await runProvider(ALL_PROVIDERS.groq, { stableSystem: "s", volatileSystem: "", messages: [], maxTokens: 768, apiKey: "k" });
    expect(r?.text).toBe("This part is complete.");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toMatchObject({ reasoning_effort: "low", max_tokens: 768 });
  });
});
