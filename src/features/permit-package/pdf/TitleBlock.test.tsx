// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { resolve } from "node:path";
import { Document, Page, renderToBuffer } from "@react-pdf/renderer";
import { registerPdfFonts } from "@/features/presentation/components/pdf/fonts";
import { titleBlockFields } from "../titleBlock";
import { TitleBlock } from "./TitleBlock";
import { A3_H, A3_W } from "./theme";
import { SAMPLE_P2 } from "../sample";

beforeAll(() => registerPdfFonts(resolve(process.cwd(), "public/fonts/pdf")));

const sheet = { number: "A-01", titleRo: "Plan parter", scale: "1:50", format: "A3" as const };

describe("titleBlockFields (F_01)", () => {
  it("P2: project data filled, designer names / TNA blank, note says no signature required", () => {
    const f = titleBlockFields(SAMPLE_P2, sheet, 0, 5);
    expect(f).toMatchObject({ projectNo: SAMPLE_P2.project.projectNo, sheetNo: "A-01", sheetOf: "1 / 5", scale: "1:50", date: "08.12.2026" });
    expect(f.beneficiary).toBe(SAMPLE_P2.client.fullName);
    expect(f.signatures.every((r) => r.name === "" && r.tna === "")).toBe(true);
    expect(f.signatureNote).toMatch(/nu este cerută/);
    expect(f.draft).toMatch(/CIORNĂ/);
  });
  it("P3: note asks for the TNA architect and the engineer", () => {
    expect(titleBlockFields({ ...SAMPLE_P2, level: "P3" }, sheet, 0, 1).signatureNote).toMatch(/TNA/);
  });
  it("renders on an A3 page", async () => {
    const f = titleBlockFields(SAMPLE_P2, sheet, 0, 5);
    const buf = await renderToBuffer(
      <Document>
        <Page size={[A3_W, A3_H]}><TitleBlock f={f} /></Page>
      </Document>,
    );
    expect(buf.length).toBeGreaterThan(1000);
  });
});
