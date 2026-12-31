import { describe, expect, it } from "vitest";
import { detectLocale } from "./config";

const host = "www.modulca.eu";

describe("detectLocale", () => {
  it("the visitor's own choice wins", () => {
    expect(detectLocale({ cookie: "nl", acceptLanguage: "ro", host })).toBe("nl");
  });

  it("a browser gets the first language we have, or English", () => {
    expect(detectLocale({ acceptLanguage: "ro-RO,ro;q=0.9,en;q=0.8", host })).toBe("ro");
    expect(detectLocale({ acceptLanguage: "de-DE,nl;q=0.5", host })).toBe("nl");
    expect(detectLocale({ acceptLanguage: "de-DE", host })).toBe("en");
  });

  it("search engines and link previews name no language: Romanian", () => {
    for (const acceptLanguage of [null, undefined, "", "*"]) {
      expect(detectLocale({ acceptLanguage, host })).toBe("ro");
    }
  });
});
