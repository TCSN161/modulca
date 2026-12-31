// @vitest-environment node
// The library, the consultant's offline answers and the app must give the same prices and terms.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FINISH_LEVELS } from "@/shared/types";
import { getLocalAnswer } from "./neufertKB";

const article = (f: string) => fs.readFileSync(path.join(process.cwd(), "src/knowledge", f), "utf8");
const TEXTS: [string, string][] = [
  ["pricing article", article("00-modulca/pricing-tiers.md")],
  ["steps article", article("00-modulca/the-13-steps.md")],
  ["cost article", article("12-project-management/cost-estimation.md")],
  ["consultant prompt", fs.readFileSync(path.join(process.cwd(), "src/app/api/consultant/engine.ts"), "utf8").split("const TIER_SYSTEM_PROMPTS")[0]],
  ["offline cost answer", getLocalAnswer("What is the price and budget? Show the cost estimate.")],
];

describe("our cost texts follow the app", () => {
  it.each(TEXTS)("%s: module prices of the app, no price per square metre", (_n, text) => {
    for (const l of FINISH_LEVELS) expect(text).toContain(`€${l.pricePerModule.toLocaleString("en-US")}`);
    expect(text).not.toMatch(/€\s?[\d.,–-]+\s?(\/|per )\s?m²/);
    expect(text).toMatch(/not included?/i);
  });

  it("the offline permit answer follows Law 169/2026", () => {
    const text = getLocalAnswer("What are the steps for a building permit in Romania?");
    expect(text).toContain("169/2026");
    expect(text).not.toMatch(/12 months/);
  });
});

describe("no building price per square metre without a source", () => {
  const dir = path.join(process.cwd(), "src/knowledge/14-quiz");
  const quiz = [...fs.readdirSync(`${dir}/profiles`).map((f) => `14-quiz/profiles/${f}`), ...fs.readdirSync(`${dir}/sections`).map((f) => `14-quiz/sections/${f}`)].filter((f) => f.endsWith(".md"));

  it.each(quiz)("%s", (f) => expect(article(f)).not.toMatch(/EUR|€/));

  it("the style quiz asks for a finish level, not for a price", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "src/features/quiz/questions.ts"), "utf8")).not.toMatch(/€/);
  });
});
