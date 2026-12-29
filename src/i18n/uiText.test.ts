// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ro from "./messages/ro.json";
import nl from "./messages/nl.json";
import { dataKey } from "./useDataText";
import { getPresetsForType, presetText, FLOOR_MATERIALS, WALL_MATERIALS } from "@/features/design/layouts";
import { STYLE_PINS, PROMPT_TEMPLATES, RENDER_RESOLUTIONS } from "@/features/design/components/render/renderConstants";
import { AI_ENGINES, ENGINE_HINTS } from "@/features/design/components/render/renderConstants";
import { WALL_THICKNESS_SPECS } from "@/features/design/store";
import { FURNITURE_COLORS } from "@/features/design/styles";
import { MODULE_TYPES } from "@/shared/types";
import { BOOK_REGISTRY } from "@/knowledge/15-books/_registry";
import { ARTICLES } from "@/knowledge/_index";

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return e.name.endsWith(".tsx") && !e.name.includes(".test.") ? [p] : [];
  });
}

const missing = (messages: { ui: Record<string, string>; data: Record<string, string> }, texts: Iterable<string>) =>
  [...new Set(texts)].filter((t) => /[a-z]/i.test(t) && !(dataKey(t) in messages.ui) && !(dataKey(t) in messages.data));

/** Every tx("…") and <Tx text="…" /> in the code (useUiText). */
const inCode = sources("src").flatMap((f) => {
  const src = readFileSync(f, "utf8");
  if (!src.includes("useUiText")) return [];
  return [...src.matchAll(/\btx\(("(?:[^"\\]|\\.)*")\)|<Tx text=("[^"]*")/g)].map((m) => JSON.parse(m[1] ?? m[2]) as string);
});

/** Lists of labels kept in the page itself: consultant topics and questions, book tabs and types, guide levels. */
const consultant = readFileSync("src/features/consultant/components/ConsultantChat.tsx", "utf8");
const inLists = [
  ...[...consultant.matchAll(/^  "([^"]+)",$|label: "([^"]+)", desc: "([^"]+)"/gm)].flatMap((m) => m.slice(1).filter(Boolean)),
  ...[...readFileSync("src/app/(app)/library/books/page.tsx", "utf8").matchAll(/, label: "([^"]+)"/g)].map((m) => m[1]),
  ...BOOK_REGISTRY.flatMap((b) => [b.type, ...(/[a-z]/i.test(String(b.year)) ? [String(b.year)] : [])]),
  ...ARTICLES.filter((a) => a.category === "guides").map((a) => a.difficulty ?? "beginner"),
];

/** Labels that live in data files and are translated when shown. */
const inData = [
  ...MODULE_TYPES.flatMap((m) => getPresetsForType(m.id).flatMap((p) => p.furniture.map((f) => f.label))),
  ...[...FLOOR_MATERIALS, ...WALL_MATERIALS].map((m) => m.label),
  ...Object.values(STYLE_PINS).flat().flatMap((p) => [p.label, p.cat]),
  ...Object.values(PROMPT_TEMPLATES).flatMap((p) => [p.label, p.description]),
  ...Object.values(RENDER_RESOLUTIONS).map((r) => r.label),
  ...Object.values(AI_ENGINES).map((e) => e.speed),
  ...Object.values(ENGINE_HINTS),
  ...Object.values(WALL_THICKNESS_SPECS).map((s) => s.label),
  ...Object.values(FURNITURE_COLORS).flat().map((c) => c.label),
  // hints of the error pages of the steps, and errors a render can end with
  ...sources("src/app").flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bhint="([^"]+)"/g)].map((m) => m[1])),
  ...[...readFileSync("src/features/design/components/render/useRenderEngine.ts", "utf8").matchAll(/setAiError\(\s*(?:inputMode === "scene"\s*\?\s*)?"([^"]+)"(?:\s*:\s*"([^"]+)")?/g)].flatMap((m) => m.slice(1).filter(Boolean)),
];

describe("useUiText: no English left in the project steps", () => {
  it("finds the texts in the code", () => expect(inCode.length).toBeGreaterThan(300));
  it("every text has Romanian", () => expect(missing(ro, [...inCode, ...inLists, ...inData])).toEqual([]));
  it("finds the lists", () => expect(inLists.length).toBeGreaterThan(30));
  it("every ready-made layout has a name and a description in Romanian and Dutch", () => {
    const english = MODULE_TYPES.flatMap((m) => getPresetsForType(m.id).flatMap((p) => ["ro", "nl"].filter((l) => {
      const t = presetText(p, l, m.id), en = presetText(p, "en", m.id);
      return t.name === en.name || t.about === en.about;
    }).map((l) => `${m.id}/${p.id} ${l}`)));
    expect(english).toEqual([]);
  });
  it("every text has Dutch", () => expect(missing(nl, [...inCode, ...inLists, ...inData])).toEqual([]));
});
