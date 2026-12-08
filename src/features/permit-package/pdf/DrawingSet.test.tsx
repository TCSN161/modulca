/**
 * Drawing set PDF end-to-end in Node. PDF_OUT=<folder> keeps the file
 * (sample for review: p2-drawing-set.pdf).
 */
// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { registerPdfFonts } from "@/features/presentation/components/pdf/fonts";
import { SAMPLE_MODULES, SAMPLE_P2 } from "../sample";
import { buildUp, facadeModules, openings, setScale, supports } from "../drawings/geometry";
import { DrawingSetDocument, drawingSheets, translateRo } from "./DrawingSet";
import { BorderouPage } from "./WrittenPages";
import { svgChildren } from "./svgToPdf";
import type { ModuleConfig } from "@/features/design/store";
import { ROOM_LAYOUTS } from "@/features/design/layouts";
import { ANNEX_ROOM_LAYOUTS } from "@/features/design/annex/annexLayouts";
import { FURNITURE_RO, planTranslateRo } from "../drawings/roLabels";

beforeAll(() => registerPdfFonts(resolve(process.cwd(), "public/fonts/pdf")));
const pageCount = (buf: Buffer) => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;

describe("geometry", () => {
  it("low module build-up is exactly 2.50 m with ±0,00 at the floor", () => {
    const b = buildUp(SAMPLE_P2.project);
    expect(b).toMatchObject({ groundGap: 0.15, floor: 0.25, clear: 1.9, roof: 0.2, total: 2.5, groundLevel: -0.4, topLevel: 2.1 });
  });
  it("one module → 1:25; two modules → 1:50", () => {
    expect(setScale({ gridCols: 1, gridRows: 1 })).toBe(25);
    expect(setScale({ gridCols: 2, gridRows: 1 })).toBe(50);
  });
  it("scale rule: P2 keeps 1:25 for one module; P3 / P4 always 1:50 (CATUC Anexa 3)", () => {
    const one = { gridCols: 1, gridRows: 1 };
    expect(setScale(one, "P2")).toBe(25);
    expect(setScale(one, "P3")).toBe(50);
    expect(setScale(one, "P4")).toBe(50);
    expect(setScale({ gridCols: 3, gridRows: 1 }, "P2")).toBe(100);
    expect(setScale({ gridCols: 3, gridRows: 1 }, "P3")).toBe(50);
    const p3 = drawingSheets({ ...SAMPLE_P2, level: "P3" }, SAMPLE_MODULES);
    expect(p3.every((s) => s.info.scale === "1:50")).toBe(true);
    expect(drawingSheets(SAMPLE_P2, SAMPLE_MODULES)[0].info.scale).toBe("1:25");
  });
  it("9 supports per module, shared lines reused; none for the concrete raft", () => {
    expect(supports(SAMPLE_MODULES, "pads")).toHaveLength(9);
    const two = [SAMPLE_MODULES[0], { ...SAMPLE_MODULES[0], col: 1 } as ModuleConfig];
    expect(supports(two, "screw-piles")).toHaveLength(18);
    expect(supports(two, "concrete")).toHaveLength(0);
  });
  it("door on the south façade, window east, nothing north", () => {
    expect(openings(SAMPLE_MODULES, "south", SAMPLE_P2.project)).toEqual([{ kind: "door", x: 1.05, width: 0.9, sill: 0, head: 1.8 }]);
    expect(openings(SAMPLE_MODULES, "east", SAMPLE_P2.project)[0].kind).toBe("window");
    expect(openings(SAMPLE_MODULES, "north", SAMPLE_P2.project)).toEqual([]);
    expect(facadeModules(SAMPLE_MODULES, "west")).toHaveLength(1);
  });
});

describe("svgToPdf", () => {
  it("drops patterns and url() fills, keeps text with the PDF font", () => {
    const out = svgChildren(
      <g><defs><pattern id="p" /></defs><rect fill="url(#p)" width="2" height="2" /><text x="1" y="1" fontSize="3">Plan {"parter"}</text></g>,
    ) as { props: { children: { props: Record<string, unknown> }[] } };
    const [, rect, text] = out.props.children as unknown as { props: Record<string, unknown> }[];
    expect(rect.props.fill).toBe("none");
    expect(rect.props.width).toBe(2);
    expect(text.props.children).toBe("Plan parter");
    expect((text.props.style as { fontFamily: string }).fontFamily).toBe("Inter");
  });
  it("translates the app drawing's English labels", () => {
    expect(translateRo("LEGEND")).toBe("LEGENDĂ");
    expect(translateRo("1 modules")).toBe("1 modul");
    expect(translateRo("Garden Office (1)")).toBe("Birou de grădină (1)");
  });
  it("plan sheet: every app furniture label has a Romanian name; mm → cm", () => {
    const labels = new Set(
      [...ROOM_LAYOUTS, ...ANNEX_ROOM_LAYOUTS].flatMap((r) => r.presets.flatMap((p) => p.furniture.map((f) => f.label))),
    );
    expect([...labels].filter((l) => !FURNITURE_RO[l])).toEqual([]);
    expect(planTranslateRo("Office Desk")).toBe("Birou");
    expect(planTranslateRo("3000")).toBe("300");
    expect(planTranslateRo("6000")).toBe("600");
    expect(planTranslateRo("LEGEND")).toBe("LEGENDĂ");
  });
  it("the A-01 plan prints Romanian furniture and cm, no English or mm", () => {
    const plan = drawingSheets(SAMPLE_P2, SAMPLE_MODULES)[0];
    const texts: string[] = [];
    const walk = (n: unknown) => {
      if (Array.isArray(n)) return n.forEach(walk);
      const el = n as { props?: { children?: unknown } } | null;
      if (!el?.props) return;
      if (typeof el.props.children === "string") texts.push(el.props.children);
      else walk(el.props.children);
    };
    walk(svgChildren(plan.tree, translateRo));
    expect(texts).toContain("300");
    expect(texts).not.toContain("3000");
    expect(texts.some((t) => /Desk|Chair|Shelf/.test(t))).toBe(false);
    expect(texts).toContain("Cote în cm; mobilierul este orientativ.");
  });
});

describe("drawing set PDF", () => {
  for (const foundation of ["pads", "screw-piles", "concrete"] as const) {
    it(`renders borderou + 6 A3 sheets (${foundation})`, async () => {
      const inp = { ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation } };
      const sheets = drawingSheets(inp, SAMPLE_MODULES);
      const buf = await renderToBuffer(
        <DrawingSetDocument inp={inp} modules={SAMPLE_MODULES} borderou={<BorderouPage inp={inp} sheets={sheets.map((s) => s.info)} />} />,
      );
      if (process.env.PDF_OUT && foundation === "pads") writeFileSync(join(process.env.PDF_OUT, "p2-drawing-set.pdf"), buf);
      expect(pageCount(buf)).toBe(7);
    }, 30000);
  }
});
