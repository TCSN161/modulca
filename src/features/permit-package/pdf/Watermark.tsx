/**
 * 5.24 — "PREVIZUALIZARE — neplătit" across every page of an unpaid preview.
 * Drawn last on the page (on top), light red, diagonal; nothing when no text.
 */
import { Text, View } from "@react-pdf/renderer";
import { DRAFT_RED, MM } from "./theme";

/** A4 portrait, pt. */
export const A4_W = 210 * MM;
export const A4_H = 297 * MM;

export const PREVIEW_WATERMARK_RO = "PREVIZUALIZARE — neplătit";

export function Watermark({ text, width, height }: { text?: string; width: number; height: number }) {
  if (!text) return null;
  const size = Math.round(Math.min(width, height) / 9);
  return (
    <View fixed style={{ position: "absolute", top: 0, left: 0, width, height, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: size, fontWeight: 700, color: DRAFT_RED, opacity: 0.16, transform: "rotate(-30deg)" }}>{text}</Text>
    </View>
  );
}
