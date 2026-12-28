/**
 * Visible "AI-generated image" mark on downloaded AI images (AI Act, art. 50 transparency).
 *
 * The site already shows the pill on screen (AiImageLabel). This writes the same
 * text into the pixels of the file the user saves, so the mark travels with the
 * image. Browser canvas only, no library. Blender renders and 3D captures are
 * not AI images: do not pass them here.
 */

/** Same strings as `render.aiImage` in src/i18n/messages/*.json (checked by the test). */
export const AI_IMAGE_LABEL: Record<"ro" | "en" | "nl", string> = {
  ro: "Imagine generată cu AI",
  en: "AI-generated image",
  nl: "AI-gegenereerde afbeelding",
};

/** Label in the interface language; unknown locales get English. */
export function aiImageLabelText(locale: string | null | undefined): string {
  const lang = (locale || "").slice(0, 2).toLowerCase();
  return lang === "ro" || lang === "nl" ? AI_IMAGE_LABEL[lang] : AI_IMAGE_LABEL.en;
}

export interface LabelLayout {
  fontSize: number;
  padX: number;
  padY: number;
  margin: number;
}

/**
 * Sizes of the pill for an image of `width`×`height`: about 2.2 % of the short
 * side, never below 12 px (legible) and never above 40 px (small, in a corner).
 */
export function labelLayout(width: number, height: number): LabelLayout {
  const short = Math.max(1, Math.min(width || 1, height || 1));
  const fontSize = Math.round(Math.min(40, Math.max(12, short * 0.022)));
  return {
    fontSize,
    padX: Math.round(fontSize * 0.7),
    padY: Math.round(fontSize * 0.4),
    margin: Math.round(fontSize * 0.8),
  };
}

/** MIME the stamped file is written as: JPEG stays JPEG, anything else becomes PNG (keeps transparency). */
export function stampedMime(inputMime: string): "image/jpeg" | "image/png" {
  return /^image\/jpe?g$/i.test(inputMime) ? "image/jpeg" : "image/png";
}

/** File name with the extension that matches `mime`. */
export function withExtension(filename: string, mime: string): string {
  const ext = mime === "image/jpeg" ? "jpg" : "png";
  const dot = filename.lastIndexOf(".");
  const stem = dot > 0 ? filename.slice(0, dot) : filename;
  return `${stem}.${ext}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => reject(new Error("image decode timeout")), 15_000);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); reject(new Error("image decode failed")); };
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

/**
 * Draw the label (white text on a dark pill, bottom-left corner) on a copy of
 * `blob`. Returns the original blob when there is no canvas (tests, very old
 * browsers) so a download never fails because of the mark.
 */
export async function stampAiLabel(blob: Blob, text: string): Promise<Blob> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImage(objectUrl);
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return blob;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return blob;
    const mime = stampedMime(blob.type);
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);

    const { fontSize, padX, padY, margin } = labelLayout(w, h);
    ctx.font = `500 ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
    ctx.textBaseline = "middle";
    const textW = Math.ceil(ctx.measureText(text).width);
    const boxW = Math.min(w - 2 * margin, textW + 2 * padX);
    const boxH = fontSize + 2 * padY;
    const x = margin, y = h - margin - boxH;
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    roundRect(ctx, x, y, boxW, boxH, boxH / 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, x + padX, y + boxH / 2, boxW - 2 * padX);

    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.92));
    return out ?? blob;
  } catch {
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Save a blob as a file through a temporary link. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Fetch (if needed) and stamp an AI image; the file name gets the extension of the stamped type. */
export async function stampedAiFile(
  src: string | Blob,
  filename: string,
  locale: string | null | undefined,
): Promise<{ blob: Blob; filename: string }> {
  const input = typeof src === "string" ? await fetchBlob(src) : src;
  const blob = await stampAiLabel(input, aiImageLabelText(locale));
  return { blob, filename: withExtension(filename, blob.type || input.type) };
}

async function fetchBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`image fetch ${res.status}`);
  return res.blob();
}

/** Stamp and save an AI image. Throws when the image cannot be fetched. */
export async function downloadAiImage(
  src: string | Blob,
  filename: string,
  locale: string | null | undefined,
): Promise<void> {
  const file = await stampedAiFile(src, filename, locale);
  saveBlob(file.blob, file.filename);
}
