/**
 * 5.20 E2: prompt and output size for rendering a view saved in the 3D viewer.
 * Same rule as viewPrompt.ts (bake-off §4.2): first say what the picture is and
 * what to keep, then the style. The picture sent is exactly the saved camera.
 */
import type { SavedView, ViewId } from "../../viewerPrefs";
import { IMG2IMG_PROMPT_MAX, summarizeModules } from "./viewPrompt";

export const SAVED_VIEW_ENGINE = "cloudflare-klein";
export const VARIANT_CHOICES = [2, 3, 4] as const;

const SENTENCE: Record<ViewId, (house: string) => string> = {
  plan: (h) => `Turn this top-down 3D floor plan of ${h} into a photorealistic furnished floor plan seen straight from above. Keep the exact camera, every wall, door and window opening and every furniture position.`,
  exterior: (h) => `Turn this 3D exterior view of ${h} into a photorealistic architectural photograph in a garden. Keep the exact camera, the building volume, the flat roof, every window and door opening.`,
  interior: (h) => `Turn this 3D cutaway of ${h} into a photorealistic architectural cutaway render seen from above at the same angle. Keep the exact camera, the walls, every opening and every furniture position.`,
  rooms: (h) => `Turn this 3D view of ${h} into a photoreal interior photograph; keep the exact camera, walls, openings and furniture positions.`,
  facade: (h) => `Turn this straight front elevation of ${h} into a photorealistic facade photograph. Keep the exact flat front view, the proportions, the vertical timber boards, every window and door opening.`,
  section: (h) => `Turn this building section of ${h} into a photorealistic cross-section illustration. Keep the exact flat view, the cut walls, floor and roof, and every furniture position.`,
  axo: (h) => `Turn this axonometric view of ${h} into a photorealistic architectural model render at the same angle. Keep the exact camera, the building volume, the flat roof, every opening.`,
  structure: (h) => `Turn this 3D timber frame of ${h} into a photorealistic photograph of a wooden frame under construction. Keep the exact camera and every post, beam, stud and joist; add no cladding.`,
};

/** "garden-office" → "garden office", "living" → "living room". */
const roomName = (moduleType: string) =>
  moduleType === "living" ? "living room" : moduleType.toLowerCase().replace(/-/g, " ");

const OUTSIDE: ViewId[] = ["exterior", "facade", "axo"];

export function savedViewPrompt(i: {
  view: ViewId;
  moduleLabels: string[];
  roomLabel?: string;
  styleName: string;
  /** English name of the facade stain, e.g. "charcoal". */
  facade: string;
}): string {
  const n = i.moduleLabels.length;
  const house = i.view === "rooms"
    ? `the ${roomName(i.roomLabel || "room")} of a timber module`
    : `a modular house (${n} module${n === 1 ? "" : "s"}: ${summarizeModules(i.moduleLabels)})`;
  const tail = [
    OUTSIDE.includes(i.view) ? `${i.facade} vertical timber cladding` : "",
    `${i.styleName} design style`,
    "natural daylight, photorealistic",
  ].filter(Boolean).join(", ");
  return `${SENTENCE[i.view](house)} ${tail}`.slice(0, IMG2IMG_PROMPT_MAX);
}

/** Output with the shape of the saved view, long side `max` (≤ 1024 for klein), multiples of 16. */
export function savedViewSize(view: Pick<SavedView, "size">, max: number): { width: number; height: number } {
  const [w, h] = view.size && view.size[0] > 0 && view.size[1] > 0 ? view.size : [16, 9];
  const long = Math.min(1024, max);
  const scale = long / Math.max(w, h);
  const snap = (v: number) => Math.max(256, Math.round((v * scale) / 16) * 16);
  return { width: snap(w), height: snap(h) };
}
