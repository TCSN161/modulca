// @vitest-environment jsdom
import { expect, it } from "vitest";
import { clearConsent, getStoredConsent, storeConsent } from "./analyticsConsent";

it("forgets the choice and deletes only the statistics cookies", () => {
  storeConsent("granted");
  for (const c of ["_ga=1", "_ga_ABC=1", "_clck=1", "_clsk=1", "modulca-locale=ro"]) document.cookie = `${c}; path=/`;
  clearConsent();
  expect(getStoredConsent()).toBeNull();
  expect(document.cookie).toBe("modulca-locale=ro");
});
