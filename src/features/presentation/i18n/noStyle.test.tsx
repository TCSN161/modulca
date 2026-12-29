/** No style chosen: Finalize, the slides and the PDF say so with the same words, and nothing calls the project "Modern". */
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import nl from "@/i18n/messages/nl.json";
import ro from "@/i18n/messages/ro.json";
import CoverSlide from "../components/slides/CoverSlide";
import DescriptionSlide from "../components/slides/DescriptionSlide";
import VisionSlide from "../components/slides/VisionSlide";
import type { SlideContext } from "../components/slides/types";
import { TEMPLATES } from "../templates";
import { presentationT } from ".";

const EXPECTED = { en: "Not selected", ro: ro.ui["not-selected"], nl: nl.ui["not-selected"] };

describe.each(["en", "ro", "nl"] as const)("no style chosen (%s)", (locale) => {
  const t = presentationT(locale);
  const slides = (styleName: string | null) => {
    const ctx: SlideContext = {
      template: { ...TEMPLATES.minimal, label: "" }, t, projectName: "Casa Ana", clientName: "",
      moduleCount: 2, totalAreaSqm: 18, usableAreaSqm: 12.5, styleName, finishName: "Standard",
      savedRenders: [], coverRenderIndex: 0, setCoverRenderIndex: () => {},
    };
    const { container, unmount } = render(<>
      <CoverSlide {...ctx} />
      <DescriptionSlide {...ctx} slideNumber={2} roomTypes={["living", "bedroom"]} totalEstimateEur={20000} />
      <VisionSlide {...ctx} slideNumber={3} />
    </>);
    const text = container.textContent ?? "";
    unmount();
    return text;
  };

  it("same words as Finalize", () => {
    expect(t("common.noStyle")).toBe(EXPECTED[locale]);
    const text = slides(null);
    expect(text).toContain(EXPECTED[locale]);
    expect(text).toContain(t("cover.styleLineNone"));
    expect(text).toContain(t("vision.noStyle"));
    expect(text).not.toMatch(/modern\b/i);
    expect(text).not.toMatch(/\{\w+\}|common\.|description\./);
  });

  it("a chosen style is named", () => {
    const text = slides("Japandi");
    expect(text).toContain("japandi");
    expect(text).not.toContain(EXPECTED[locale]);
  });
});

describe("saved renders", () => {
  const text = "Modern interior design visualization of BEDROOM02. Generated via 3D scene conversion using AI engine at Standard resolution.";
  it("room and style in the presentation's language; no style, no style name", () => {
    const t = presentationT("ro", { "warm-contemporary": "Contemporan cald" });
    const label = (l: string) => t.renderLabel({ moduleType: "bedroom", label: l });
    expect(label("BEDROOM02 — Modern AI Render")).toBe("Dormitor 2");
    expect(label("BEDROOM02 — AI Render")).toBe("Dormitor 2");
    expect(label("BEDROOM02 — Warm Contemporary AI Render")).toBe("Dormitor 2 — Contemporan cald");
    expect(label("BEDROOM02")).toBe("Dormitor 2");
    expect(label("Camera Anei")).toBe("Camera Anei");
  });
  it("the automatic English description is not shown in Romanian or Dutch", () => {
    expect(presentationT("ro").renderNote(text)).toBe("");
    expect(presentationT("nl").renderNote(text)).toBe("");
    expect(presentationT("en").renderNote(text)).toBe(text);
    expect(presentationT("ro").renderNote("Scris de mine")).toBe("Scris de mine");
  });
});
