// @vitest-environment node
import { describe, it, expect } from "vitest";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { upgradeEmailHtml } from "./email-templates";

const NOT_BUILT = /white-label|account manager|client dashboard|team|dwg|dxf|4k|custom sizes|real pricing/i;

describe("no old promises", () => {
  it.each([["ro", ro], ["en", en], ["nl", nl]])("%s: market figures on the press page name their source", (_l, m) => {
    const { romania, netherlands } = m.press.thesis;
    for (const line of [...Object.values(romania), ...Object.values(netherlands)]) {
      if (/\d/.test(line)) expect(line).toMatch(/\((sursa|source|bron): /);
    }
  });

  it.each([["ro", ro], ["en", en], ["nl", nl]])("%s: the press page announces no passed date", (_l, m) => {
    expect(JSON.stringify([m.press.glance.launchedValue, m.press.mediaKit])).not.toMatch(/20\d\d/);
  });

  it.each([["ro", ro], ["en", en], ["nl", nl]])("%s: the FAQ promises nothing from a roadmap", (_l, m) => {
    expect(JSON.stringify(m.faq)).not.toMatch(/roadmap|foaia de parcurs/i);
  });

  it.each(["premium", "architect", "constructor"])("the %s upgrade e-mail lists only what runs", (tier) => {
    const items = upgradeEmailHtml(tier).match(/<li>.*?<\/li>/g) ?? [];
    expect(items).toHaveLength(5);
    expect(items.join()).not.toMatch(NOT_BUILT);
  });
});
