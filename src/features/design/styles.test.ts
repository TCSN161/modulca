import { describe, it, expect } from "vitest";
import { STYLE_DIRECTIONS } from "./styles";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";

const free = STYLE_DIRECTIONS.filter((s) => s.tier === "free").map((s) => s.id);
const premium = STYLE_DIRECTIONS.length - free.length;

function texts(node: unknown, key: string): string[] {
  if (!node || typeof node !== "object") return [];
  return Object.entries(node).flatMap(([k, v]) => (k === key && typeof v === "string" ? [v] : texts(v, key)));
}

describe("style tiers", () => {
  it("keeps the traditional Romanian style in the free plan", () => {
    expect(free).toEqual(["scandinavian", "industrial", "warm-contemporary", "traditional-romanian"]);
  });

  it.each([["ro", ro], ["en", en], ["nl", nl]])("the style counts in the %s texts match the data", (_l, messages) => {
    const numbers = (key: string) => texts(messages, key).map((s) => (s.match(/\d+/g) ?? []).map(Number));
    expect(numbers("freeTier")).toContainEqual([free.length, STYLE_DIRECTIONS.length]);
    expect(numbers("unlockHint")).toContainEqual([premium]);
    expect(numbers("allUnlocked")).toContainEqual([STYLE_DIRECTIONS.length]);
  });
});
