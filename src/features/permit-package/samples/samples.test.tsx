/**
 * 5.25 — sample PDFs per level. SAMPLES_OUT=<folder> writes the 6 PDFs + README.md:
 *   SAMPLES_OUT=docs/research/permit-package/samples-5.25 npx vitest run src/features/permit-package/samples
 */
// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { registerPdfFonts } from "@/features/presentation/components/pdf/fonts";
import { SAMPLE_MODULES, SAMPLE_P2 } from "../sample";
import { P2PackageDocument } from "../pdf/P2Package";
import { SkeletonDocument } from "./SkeletonDocument";
import { SAMPLE_LEVELS, sampleOrder } from "./sampleInputs";
import { samplesReadme } from "./readme";

const OUT = process.env.SAMPLES_OUT;
const P2_FILE = "P2-fara-formalitati-REAL-MCA-2026-0001.pdf";
const pageCount = (buf: Buffer) => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;

beforeAll(() => {
  registerPdfFonts(resolve(process.cwd(), "public/fonts/pdf"));
  if (OUT) mkdirSync(OUT, { recursive: true });
});

describe("5.25 skeleton catalog", () => {
  it("covers the forms the brief names", () => {
    const titles = SAMPLE_LEVELS.flatMap((l) => l.items.map((i) => i.title)).join("\n");
    for (const f of ["F-NOT_01", "F-NOT_07", "F=02", "F_CU_04", "F_A_01", "F_A_03", "F_A_08", "F_A_10"]) expect(titles).toContain(f);
  });
  it("every level has unique item codes, a file name and some items", () => {
    for (const l of SAMPLE_LEVELS) {
      const codes = l.items.map((i) => i.code);
      expect(new Set(codes).size, l.id).toBe(codes.length);
      expect(l.fileName).toMatch(/\.pdf$/);
      expect(l.items.length).toBeGreaterThan(5);
    }
  });
  it("house sample is 6 modules, 48.88 m² (5.75 × 8.50, shared walls), standard height", () => {
    const p = sampleOrder("P3-CASA").inp.project;
    expect(p.moduleCount).toBe(6);
    expect(p.builtAreaM2).toBe(48.88);
    expect(p.totalHeightM).toBe(3.3);
  });
});

describe("5.25 sample PDFs", () => {
  it("P2: the real package, unchanged", async () => {
    const buf = await renderToBuffer(<P2PackageDocument inp={SAMPLE_P2} modules={SAMPLE_MODULES} />);
    if (OUT) writeFileSync(join(OUT, P2_FILE), buf);
    expect(pageCount(buf)).toBeGreaterThanOrEqual(10);
  }, 60000);

  for (const level of SAMPLE_LEVELS) {
    it(`${level.id}: cover + borderou + one page per item + real pages`, async () => {
      const buf = await renderToBuffer(<SkeletonDocument level={level} />);
      if (OUT) writeFileSync(join(OUT, level.fileName), buf);
      const real = level.items.reduce((n, i) => n + (i.real?.length ?? 0), 0);
      expect(pageCount(buf)).toBeGreaterThanOrEqual(2 + level.items.length + real);
    }, 120000);
  }

  it("README lists every level file", () => {
    const md = samplesReadme(SAMPLE_LEVELS, P2_FILE);
    for (const l of SAMPLE_LEVELS) expect(md).toContain(l.fileName);
    if (OUT) writeFileSync(join(OUT, "README.md"), md);
  });
});
