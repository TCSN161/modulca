/**
 * Pictures on the inspiration board (Costin, 29 Dec 2026).
 * Uploads live in the browser storage and in the saved project, so they are
 * shrunk first: a phone photo of 4 MB becomes about 100-200 KB.
 */
import type { MoodboardPin } from "../../store";

const MAX_SIDE = 1000;

/** null when the browser cannot read the file (HEIC on a computer, not a picture). */
export async function shrinkUpload(file: Blob, maxSide = MAX_SIDE, quality = 0.78): Promise<string | null> {
  if (!file.type.startsWith("image/")) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("decode"));
      img.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type LinkProblem = "notALink" | "pinterestPage";

/** A Pinterest link is a page, not a picture; the picture itself is on i.pinimg.com. */
export function linkProblem(raw: string): LinkProblem | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return "notALink";
  }
  if (u.protocol !== "https:") return "notALink";
  if (/(^|\.)pinterest\.[a-z.]+$/i.test(u.hostname) || u.hostname.toLowerCase() === "pin.it") return "pinterestPage";
  return null;
}

export function loadsAsImage(url: string, timeoutMs = 10_000): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(false), timeoutMs);
    img.onload = () => { clearTimeout(timer); resolve(true); };
    img.onerror = () => { clearTimeout(timer); resolve(false); };
    img.src = url;
  });
}

/** Folder names in the order in which they first appear on the board. */
export function foldersOf(pins: MoodboardPin[]): string[] {
  return [...new Set(pins.map((p) => p.folder).filter((f): f is string => !!f))];
}
