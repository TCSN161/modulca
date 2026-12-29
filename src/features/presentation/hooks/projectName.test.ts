import { describe, it, expect } from "vitest";
import { pickProjectName, presentationFileName, DEFAULT_PROJECT_NAME } from "./projectName";
import { isDefaultProjectName } from "@/features/design/defaultProjectName";
import { dataKey } from "@/i18n/dataKey";
import nl from "@/i18n/messages/nl.json";
import ro from "@/i18n/messages/ro.json";
import { presentationT } from "../i18n";

describe("BUG-ST07 — presentation uses the project name", () => {
  it("cloud name wins", () => {
    expect(pickProjectName("p1", { id: "p1", name: "Local" }, "Smoke Test 1.03")).toBe("Smoke Test 1.03");
  });
  it("active ref is used only when its id matches", () => {
    expect(pickProjectName("p1", { id: "p1", name: "Casa Ana" })).toBe("Casa Ana");
    expect(pickProjectName("p1", { id: "other", name: "Stale" })).toBe(DEFAULT_PROJECT_NAME);
    expect(pickProjectName("demo", { id: "x", name: "Demo house" })).toBe("Demo house");
  });
  it("falls back to the default for blank names", () => {
    expect(pickProjectName("p1", {}, "   ")).toBe(DEFAULT_PROJECT_NAME);
  });
  it("the default follows the UI language, a real name does not change", () => {
    expect(pickProjectName("p1", {}, null, "Proiectul meu")).toBe("Proiectul meu");
    expect(pickProjectName("p1", {}, "Casa Ana", "Proiectul meu")).toBe("Casa Ana");
  });
  it("a default stored by the app is shown in the language of the page", () => {
    for (const stored of ["Untitled Project", "My Modular Home", "Mijn project"]) {
      expect(pickProjectName("p1", {}, stored, "Proiectul meu")).toBe("Proiectul meu");
      expect(pickProjectName("p1", { id: "p1", name: stored }, null, "Proiectul meu")).toBe("Proiectul meu");
    }
    expect(pickProjectName("p1", { id: "p1", name: "Casa Ana" }, "Untitled Project", "Proiectul meu")).toBe("Casa Ana");
  });
  it("Finalize and Presentation use the same default, and it counts as one", () => {
    const key = dataKey(DEFAULT_PROJECT_NAME) as "my-modular-home";
    expect(presentationT("en")("common.defaultProjectName")).toBe(DEFAULT_PROJECT_NAME);
    expect(presentationT("ro")("common.defaultProjectName")).toBe(ro.ui[key]);
    expect(presentationT("nl")("common.defaultProjectName")).toBe(nl.ui[key]);
    for (const l of ["en", "ro", "nl"]) expect(isDefaultProjectName(presentationT(l)("common.defaultProjectName"))).toBe(true);
  });
  it("builds a safe PDF filename", () => {
    expect(presentationFileName("Casa Ana", "pdf", "Prezentare")).toBe("Casa_Ana_Prezentare.pdf");
    expect(presentationFileName("Smoke Test 1.03")).toBe("Smoke_Test_1.03_Presentation.pdf");
    expect(presentationFileName('a/b:c*"d')).toBe("abcd_Presentation.pdf");
    expect(presentationFileName("")).toBe("My_Modular_Home_Presentation.pdf");
  });
});
