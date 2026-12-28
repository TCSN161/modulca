import { expect, it } from "vitest";
import { drawingFileName, greySvg, placeOnPage } from "./exportDrawing";

it("turns every colour of the drawing grey and leaves the rest alone", () => {
  expect(greySvg('<path fill="#C0391F" stroke="#fff" d="M0 0"/><g style="fill: #00ff00" id="#abc"/>'))
    .toBe('<path fill="#5e5e5e" stroke="#ffffff" d="M0 0"/><g style="fill: #969696" id="#abc"/>');
});

it("puts the 800 × 900 sheet on A3 without stretching it", () => {
  const p = placeOnPage(1600, 1800, 842, 1191);
  expect(p.w).toBe(842);
  expect(p.w / p.h).toBeCloseTo(800 / 900, 3);
  expect(p.y).toBeCloseTo((1191 - p.h) / 2, 1);
});

it("names the file in the user's language, without diacritics", () => {
  expect(drawingFileName("PLANUL CASEI", null, "pdf")).toBe("MCA-planul-casei.pdf");
  expect(drawingFileName("SECȚIUNEA A-A", "Baie", "svg")).toBe("MCA-baie-sectiunea-a-a.svg");
});
