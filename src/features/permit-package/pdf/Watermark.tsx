/**
 * 5.24 — "PREVIZUALIZARE — neplătit" across every page of an unpaid preview.
 * Drawn last on the page (on top), light red, one diagonal line: a text box as
 * long as the diagonal, centred on the page, rotated about its own centre.
 * Nothing when there is no text.
 */
import { Text, View } from "@react-pdf/renderer";
import { DRAFT_RED, MM } from "./theme";

/** A4 portrait, pt. */
export const A4_W = 210 * MM;
export const A4_H = 297 * MM;

export const PREVIEW_WATERMARK_RO = "PREVIZUALIZARE — neplătit";

export function Watermark({ text, width, height }: { text?: string; width: number; height: number }) {
  if (!text) return null;
  const diag = Math.hypot(width, height);
  const size = Math.round(Math.min(width, height) / 14);
  const angle = -(Math.atan2(height, width) * 180) / Math.PI;
  return (
    <View fixed style={{ position: "absolute", top: 0, left: 0, width, height }}>
      <Text
        style={{
          position: "absolute",
          left: (width - diag) / 2,
          top: height / 2 - size * 0.6,
          width: diag,
          textAlign: "center",
          fontSize: size,
          fontWeight: 700,
          color: DRAFT_RED,
          opacity: 0.16,
          transformOrigin: "50% 50%",
          transform: `rotate(${angle.toFixed(1)}deg)`,
        }}
      >
        {text}
      </Text>
    </View>
  );
}
