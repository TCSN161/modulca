/** Installation points of a bathroom with its own hall (halfBathLayouts.ts): they turn and mirror with the layout. */
import { isFrontHall } from "../../../halfBathLayouts";
import { normalizeRotation, type LayoutModule } from "../../../layoutRotation";

export type MepType =
  | "outlet" | "light" | "switch"
  | "plumbing-cold" | "plumbing-hot" | "drain"
  | "hvac-supply" | "hvac-return" | "thermostat"
  | "fixture-wc" | "fixture-sink" | "fixture-bath" | "fixture-shower";

export interface MepElement {
  type: MepType;
  x: number; y: number;
  x2?: number; y2?: number;
  label?: string;
}

/** Hall beside the bathroom, as that layout is drawn: hall west, entrance south; pipes along the bathroom's outer wall, drain to the wet (south) wall. */
const SIDE_HALL: MepElement[] = [
  { type: "outlet", x: 0.36, y: 0.9 },
  { type: "outlet", x: 0.96, y: 0.66 },
  { type: "light", x: 0.2, y: 0.62 },
  { type: "light", x: 0.66, y: 0.42 },
  { type: "switch", x: 0.36, y: 0.75 },
  { type: "switch", x: 0.36, y: 0.64 },
  { type: "fixture-wc", x: 0.88, y: 0.18 },
  { type: "fixture-sink", x: 0.9, y: 0.5 },
  { type: "fixture-shower", x: 0.72, y: 0.83 },
  { type: "plumbing-cold", x: 0.985, y: 0.1, x2: 0.985, y2: 1 },
  { type: "plumbing-cold", x: 0.985, y: 0.1, x2: 0.88, y2: 0.1 },
  { type: "plumbing-cold", x: 0.985, y: 0.47, x2: 0.9, y2: 0.47 },
  { type: "plumbing-cold", x: 0.985, y: 0.8, x2: 0.78, y2: 0.8 },
  { type: "plumbing-hot", x: 0.965, y: 0.53, x2: 0.965, y2: 1 },
  { type: "plumbing-hot", x: 0.965, y: 0.53, x2: 0.9, y2: 0.53 },
  { type: "plumbing-hot", x: 0.965, y: 0.86, x2: 0.78, y2: 0.86 },
  { type: "drain", x: 0.82, y: 0.18, x2: 0.82, y2: 1 },
  { type: "drain", x: 0.9, y: 0.5, x2: 0.82, y2: 0.5 },
  { type: "drain", x: 0.72, y: 0.9, x2: 0.82, y2: 0.9 },
  { type: "hvac-return", x: 0.7, y: 0.03 },
];

/** Hall across the front, as drawn: hall south, both doors in the middle; everything on the back (north) wall, drain out at the WC. */
const FRONT_HALL: MepElement[] = [
  { type: "outlet", x: 0.66, y: 0.03 },
  { type: "outlet", x: 0.72, y: 0.97 },
  { type: "light", x: 0.5, y: 0.36 },
  { type: "light", x: 0.5, y: 0.8 },
  { type: "switch", x: 0.29, y: 0.63 },
  { type: "switch", x: 0.29, y: 0.97 },
  { type: "fixture-shower", x: 0.16, y: 0.16 },
  { type: "fixture-sink", x: 0.5, y: 0.1 },
  { type: "fixture-wc", x: 0.84, y: 0.13 },
  { type: "plumbing-cold", x: 0.1, y: 0.015, x2: 1, y2: 0.015 },
  { type: "plumbing-cold", x: 0.12, y: 0.015, x2: 0.12, y2: 0.12 },
  { type: "plumbing-cold", x: 0.47, y: 0.015, x2: 0.47, y2: 0.1 },
  { type: "plumbing-cold", x: 0.9, y: 0.015, x2: 0.9, y2: 0.1 },
  { type: "plumbing-hot", x: 0.2, y: 0.035, x2: 1, y2: 0.035 },
  { type: "plumbing-hot", x: 0.2, y: 0.035, x2: 0.2, y2: 0.12 },
  { type: "plumbing-hot", x: 0.53, y: 0.035, x2: 0.53, y2: 0.1 },
  { type: "drain", x: 0.16, y: 0.2, x2: 0.84, y2: 0.2 },
  { type: "drain", x: 0.5, y: 0.1, x2: 0.5, y2: 0.2 },
  { type: "drain", x: 0.84, y: 0.2, x2: 0.84, y2: 0 },
  { type: "hvac-return", x: 0.7, y: 0.36 },
];

/** A point of the room, 0–1 on both axes, mirrored west–east and then turned clockwise like the layout. */
function placed(x: number, y: number, m: LayoutModule): [number, number] {
  let p: [number, number] = [m.layoutMirrored ? 1 - x : x, y];
  for (let r = normalizeRotation(m.layoutRotation); r > 0; r -= 90) p = [1 - p[1], p[0]];
  return p;
}

export function ownHallElements(layout: LayoutModule): MepElement[] {
  return (isFrontHall(layout.layoutPreset) ? FRONT_HALL : SIDE_HALL).map((e) => {
    const [x, y] = placed(e.x, e.y, layout);
    if (e.x2 == null || e.y2 == null) return { ...e, x, y };
    const [x2, y2] = placed(e.x2, e.y2, layout);
    return { ...e, x, y, x2, y2 };
  });
}
