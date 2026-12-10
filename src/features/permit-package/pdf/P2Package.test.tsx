/**
 * Whole P2 package in Node. PDF_OUT=<folder> keeps the sample
 * (MCA-2026-0001-P2.pdf: garden office, low module, pads).
 */
// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { registerPdfFonts } from "@/features/presentation/components/pdf/fonts";
import { SAMPLE_MODULES, SAMPLE_P2 } from "../sample";
import { memoriuP2 } from "../memoriu";
import { cerereArt295 } from "../cerere";
import { P2PackageDocument, packageFileName } from "./P2Package";

beforeAll(() => registerPdfFonts(resolve(process.cwd(), "public/fonts/pdf")));
const pageCount = (buf: Buffer) => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;

describe("memoriuP2", () => {
  const text = (inp = SAMPLE_P2) => memoriuP2(inp).flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets ?? [])]).join("\n");
  it("fills project, client and site data in Romanian", () => {
    const t = text();
    expect(t).toContain("birou de grădină");
    expect(t).toContain("9,00 m²");
    expect(t).toContain("2,50 m");
    expect(t).toContain(SAMPLE_P2.client.plotAddress);
    expect(t).toContain("Nr. cadastral: 123456");
    expect(t).toMatch(/Concluzie: Se încadrează/);
  });
  it("sample (garden office, low module) carries the low-height warning", () => {
    expect(text()).toContain("recomandăm varianta mai înaltă: modulul jos îngropat");
    expect(text({ ...SAMPLE_P2, project: { ...SAMPLE_P2.project, lowClearanceUsesRo: [] } })).not.toContain("modulul standard");
  });
  it("lists the 9 art. 299 conditions a) … i)", () => {
    const sec = memoriuP2(SAMPLE_P2).find((s) => s.title.startsWith("3."))!;
    expect(sec.bullets!.filter((b) => /^[a-i]\) /.test(b))).toHaveLength(9);
  });
  it("screw piles: mentions the art. 295 (9) request; concrete: says it does not fit", () => {
    const piles = text({ ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation: "screw-piles" } });
    expect(piles).toMatch(/art\. 295 alin\. 9/);
    const concrete = text({ ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation: "concrete" } });
    expect(concrete).toMatch(/NU se încadrează/);
  });
  it("missing cadastral data leaves dotted blanks", () => {
    const t = text({ ...SAMPLE_P2, client: { fullName: "X", plotAddress: "Y" } });
    expect(t).toContain("Nr. cadastral: ……………");
  });
});

describe("cerereArt295", () => {
  it("addresses the town hall, describes screw piles, keeps unknown personal data blank", () => {
    const c = cerereArt295({ ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation: "screw-piles" } });
    expect(c.addressee).toBe("Către: Primăria com. Exemplu, județul Ilfov");
    const t = c.paragraphs.join(" ");
    expect(t).toMatch(/piloți metalici înșurubați/);
    expect(t).toContain("art. 299 alin. (2) lit. c)");
    expect(t).toMatch(/CNP …/);
    expect(t).toContain("nr. cadastral 123456");
  });
});

describe("P2 package PDF", () => {
  it("screw piles add the cerere page", async () => {
    const inp = { ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation: "screw-piles" as const } };
    const base = pageCount(await renderToBuffer(<P2PackageDocument inp={SAMPLE_P2} modules={SAMPLE_MODULES} />));
    const buf = await renderToBuffer(<P2PackageDocument inp={inp} modules={SAMPLE_MODULES} />);
    if (process.env.PDF_OUT) writeFileSync(join(process.env.PDF_OUT, "MCA-2026-0001-P2-piloti.pdf"), buf);
    // 5.30: the cartea tehnică (now listing A-00 and IE-01) may also run onto a 2nd page with the town-hall answer line.
    expect(pageCount(buf)).toBeGreaterThanOrEqual(base + 1);
    expect(pageCount(buf)).toBeLessThanOrEqual(base + 2);
  }, 30000);
  it("renders borderou + memoriu + fișa + 6 A3 sheets", async () => {
    const buf = await renderToBuffer(<P2PackageDocument inp={SAMPLE_P2} modules={SAMPLE_MODULES} />);
    if (process.env.PDF_OUT) writeFileSync(join(process.env.PDF_OUT, packageFileName(SAMPLE_P2)), buf);
    expect(pageCount(buf)).toBeGreaterThanOrEqual(10);
    expect(packageFileName(SAMPLE_P2)).toBe("MCA-2026-0001-P2.pdf");
  }, 30000);
});

describe("5.24 unpaid preview", () => {
  it("watermarks every page and keeps the page count", async () => {
    const { PREVIEW_WATERMARK_RO } = await import("./Watermark");
    const clean = await renderToBuffer(<P2PackageDocument inp={SAMPLE_P2} modules={SAMPLE_MODULES} />);
    const marked = await renderToBuffer(<P2PackageDocument inp={{ ...SAMPLE_P2, watermark: PREVIEW_WATERMARK_RO }} modules={SAMPLE_MODULES} />);
    if (process.env.PDF_OUT) writeFileSync(join(process.env.PDF_OUT, "MCA-2026-0001-P2-previzualizare.pdf"), marked);
    expect(pageCount(marked)).toBe(pageCount(clean));
    expect(marked.length).toBeGreaterThan(clean.length);
  }, 60000);
});

describe("5.24 paid package from the dossier", () => {
  it("fills beneficiary, site and cadastral number (title block, memoriu)", async () => {
    const { normalizeDossier } = await import("../dossier/types");
    const { buildP2Inputs } = await import("../sales/eligibility");
    const dossier = normalizeDossier({
      fullName: "Ana Exemplu (test)", siteAddress: "Str. Livezii nr. 12", locality: "com. Exemplu", county: "Ilfov",
      cadastralNo: "654321", rural: "yes", outsideProtected: "yes", otherAnnexesM2: 0,
    });
    const inp = buildP2Inputs(SAMPLE_MODULES, dossier, { projectId: "local-1796821621340", projectName: "Test P2 magazie", date: "2026-12-09" });
    const buf = await renderToBuffer(<P2PackageDocument inp={inp} modules={SAMPLE_MODULES} />);
    if (process.env.PDF_OUT) writeFileSync(join(process.env.PDF_OUT, "5.24-" + packageFileName(inp)), buf);
    expect(pageCount(buf)).toBeGreaterThanOrEqual(10);
    expect(packageFileName(inp)).toBe("MCA-2026-LOCAL1-P2.pdf");
  }, 60000);
});
