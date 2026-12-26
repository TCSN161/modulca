// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { RO } from "./ro";
import { NL } from "./nl";
import { DEFAULT_MILESTONES, DFMA_CATEGORY_LABELS, DFMA_CHECKLIST_TEMPLATES, PHASE_DEFINITIONS, PHASE_STATUS_CONFIG } from "../phases";

const DIR = "src/features/architect/components";
const code = [...readdirSync(DIR).map((f) => `${DIR}/${f}`), "src/app/(app)/project/[id]/architect/page.tsx"].map((f) => readFileSync(f, "utf8")).join("\n");
/** tx("…") calls, and labels kept in constants or passed to a card (label: "…", services={["…"]}). */
const inCode = [
  ...[...code.matchAll(/\btx\(("(?:[^"\\]|\\.)*")/g)].map((m) => JSON.parse(m[1]) as string),
  ...[...code.matchAll(/\blabel: "([^"]+)"|\b(?:tier|description|feeHint)="([^"]+)"/g)].map((m) => m[1] ?? m[2]),
  ...[...code.matchAll(/services=\{(\[[^\]]*\])\}/g)].flatMap((m) => JSON.parse(m[1]) as string[]),
];
const inData = [
  ...PHASE_DEFINITIONS.flatMap((p) => [p.label, p.aiaPhase, p.description, ...p.deliverables, ...p.clientDecisions, ...p.modularNotes, ...p.gateTemplates.flatMap((g) => [g.label, g.description])]),
  ...DFMA_CHECKLIST_TEMPLATES.flatMap((d) => [d.label, d.description]),
  ...DEFAULT_MILESTONES.flatMap((m) => [m.label, m.description ?? m.label]),
  ...Object.values(DFMA_CATEGORY_LABELS).map((c) => c.label),
  ...Object.values(PHASE_STATUS_CONFIG).map((c) => c.label),
];
const values = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

describe("architect workspace: no English left", () => {
  it("finds the texts", () => {
    expect(inCode.length).toBeGreaterThan(130);
    expect(inData.length).toBeGreaterThan(250);
  });
  it.each([["Romanian", RO], ["Dutch", NL]])("every text has %s", (_, texts) => {
    expect([...new Set([...inCode, ...inData])].filter((t) => !texts[t])).toEqual([]);
  });
  it.each([["Romanian", RO], ["Dutch", NL]])("%s keeps the {values}", (_, texts) => {
    expect(Object.entries(texts).filter(([en, t]) => values(en) !== values(t))).toEqual([]);
  });
});
