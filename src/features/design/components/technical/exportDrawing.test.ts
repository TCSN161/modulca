import { expect, it } from "vitest";
import { greySvg } from "./exportDrawing";

it("turns every colour of the drawing grey and leaves the rest alone", () => {
  expect(greySvg('<path fill="#C0391F" stroke="#fff" d="M0 0"/><g style="fill: #00ff00" id="#abc"/>'))
    .toBe('<path fill="#5e5e5e" stroke="#ffffff" d="M0 0"/><g style="fill: #969696" id="#abc"/>');
});
