/** Shared react-pdf styles for the permit package (A3 sheets + A4 written parts). */
import { StyleSheet } from "@react-pdf/renderer";
import { PDF_FONT } from "@/features/presentation/components/pdf/fonts";

export { PDF_FONT };
/** 1 mm in PDF points. */
export const MM = 72 / 25.4;
/** A3 landscape, pt. */
export const A3_W = 420 * MM;
export const A3_H = 297 * MM;
export const SHEET_MARGIN = 10 * MM;
/** Title block size on A3 (bottom right), pt. */
export const TB_W = 185 * MM;
export const TB_H = 62 * MM;

export const INK = "#111111";
export const MUTED = "#555555";
export const DRAFT_RED = "#B3261E";

export const s = StyleSheet.create({
  page: { fontFamily: PDF_FONT, fontSize: 10, color: INK, padding: 18 * MM, paddingBottom: 20 * MM },
  sheet: { fontFamily: PDF_FONT, fontSize: 7, color: INK, position: "relative" },
  h1: { fontSize: 15, fontWeight: 700, marginBottom: 4 },
  h2: { fontSize: 11.5, fontWeight: 700, marginTop: 10, marginBottom: 4 },
  p: { fontSize: 10, lineHeight: 1.45, marginBottom: 4, textAlign: "justify" },
  small: { fontSize: 8, color: MUTED },
  draftBar: {
    position: "absolute", top: 7 * MM, left: 18 * MM, right: 18 * MM,
    fontSize: 8, color: DRAFT_RED, fontWeight: 700, textAlign: "center",
  },
  footer: {
    position: "absolute", bottom: 8 * MM, left: 18 * MM, right: 18 * MM,
    fontSize: 7.5, color: MUTED, flexDirection: "row", justifyContent: "space-between",
  },
  row: { flexDirection: "row" },
  cell: { borderWidth: 0.6, borderColor: INK, padding: 3 },
});
