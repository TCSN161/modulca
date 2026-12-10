/**
 * 5.20: schematic timber structure of one module, mirroring
 * scripts/blender/module_structure.py (dimensions only; not a structural
 * design). Module-local coordinates, y = 0 at the underside of the floor
 * cassette. Openings are cut out of the wall members and framed.
 */
import { FLOOR_CASSETTE_M } from "../../annex/moduleHeight";
import { M, hasWall, sideBox, subtractRect, type Box, type ModuleInfo, type Rect } from "./houseModel";

export const OUT_LAYER = 0.1;
export const FRAME_D = 0.1;
export const POST = 0.1;
export const MEMBER_W = 0.05;
export const STUD_SPACING = 0.625;
export const BATTEN_W = 0.05;
export const FLOOR_JOIST_H = 0.2;
export const ROOF_JOIST_H = 0.12;
const PANEL_VERTICALS: [number, number][] = [[0.2, 0.25], [0.65, 0.75], [1.25, 1.35], [1.85, 1.95], [2.35, 2.4]];
const PANEL_STUD_D = 0.05;
const PANEL_BATTEN_T = 0.025;
const PANEL_INNER_D = 0.025;
const BATTEN_PITCH = 0.35;
const BATTEN_TOP = 0.2;
/** Frame starts here along the wall; 2.60 m between the posts. */
export const FRAME_START = OUT_LAYER + POST;
export const FRAME_LEN = M - 2 * FRAME_START;

export type FrameKind = "post" | "frame" | "stud" | "batten" | "floor" | "roof" | "board";
export interface Member extends Box { kind: FrameKind }

export function buildFrame(info: ModuleInfo): Member[] {
  const out: Member[] = [];
  const clear = info.heights.clearM;
  const topFloor = FLOOR_CASSETTE_M, topWall = topFloor + clear;
  const box = (kind: FrameKind, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
    out.push({ kind, p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], s: [x1 - x0, y1 - y0, z1 - z0] });
  const inner = OUT_LAYER, outer = M - OUT_LAYER;

  // corner posts, from the floor underside up into the roof
  for (const [x, z] of [[inner, inner], [outer - POST, inner], [outer - POST, outer - POST], [inner, outer - POST]]) {
    box("post", x, 0, z, x + POST, topWall + ROOF_JOIST_H, z + POST);
  }

  // floor cassette and flat roof: rim beams between posts + joists + deck
  const a = inner + POST, b = outer - POST;
  const bays = Math.ceil((b - a) / STUD_SPACING);
  const deck = (kind: "floor" | "roof", y0: number, y1: number) => {
    box(kind, a, y0, inner, b, y1, inner + POST);
    box(kind, a, y0, outer - POST, b, y1, outer);
    box(kind, inner, y0, a, inner + POST, y1, b);
    box(kind, outer - POST, y0, a, outer, y1, b);
    for (let i = 1; i < bays; i++) {
      const x = a + (i * (b - a)) / bays;
      box(kind, x - 0.025, y0, inner + POST, x + 0.025, y1, outer - POST);
    }
  };
  deck("floor", 0, FLOOR_JOIST_H);
  box("board", inner, topFloor - 0.022, inner, outer, topFloor, outer);
  if (!info.open) {
    deck("roof", topWall, topWall + ROOF_JOIST_H);
    box("board", 0, topWall + ROOF_JOIST_H, 0, M, topWall + ROOF_JOIST_H + 0.018, M);
  }

  for (const s of info.sides) {
    if (!hasWall(s.type)) continue; // open / shared side: posts and ring beams only
    // opening in wall coordinates (y from the bottom of the frame)
    const o = s.opening;
    const hole: Rect | null = o ? { u0: o.u0, u1: o.u1, y0: o.y0, y1: Math.min(o.y1, clear) } : null;
    /** u from the start of the frame; d measured inward from the outer face of the frame. */
    const add = (kind: FrameKind, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, cut = true) => {
      const r: Rect = { u0: FRAME_START + u0, u1: FRAME_START + u1, y0, y1 };
      for (const piece of cut && hole ? subtractRect(r, hole) : [r]) {
        const b3 = sideBox(s.side, piece, OUT_LAYER + d0, OUT_LAYER + d1);
        out.push({ kind, s: b3.s, p: [b3.p[0], b3.p[1] + topFloor, b3.p[2]] });
      }
    };
    const L = FRAME_LEN;
    add("frame", 0, MEMBER_W, 0, clear, 0, FRAME_D);
    add("frame", L - MEMBER_W, L, 0, clear, 0, FRAME_D);
    add("frame", MEMBER_W, L - MEMBER_W, clear - 0.1, clear, 0, FRAME_D);
    add("frame", MEMBER_W, L - MEMBER_W, 0, 0.1, 0, FRAME_D);

    for (const [u0, u1] of PANEL_VERTICALS) {
      add("stud", u0, u1, 0, clear, -PANEL_STUD_D, 0);
      add("stud", u0, u1, 0, clear, FRAME_D, FRAME_D + PANEL_INNER_D);
    }
    const count = Math.floor((clear - BATTEN_TOP - 0.1) / BATTEN_PITCH) + 1;
    for (let i = 0; i < count; i++) {
      const top = clear - BATTEN_TOP - i * BATTEN_PITCH;
      add("batten", PANEL_VERTICALS[0][0], PANEL_VERTICALS[4][1], top - BATTEN_W, top, -PANEL_STUD_D - PANEL_BATTEN_T, -PANEL_STUD_D);
      for (let j = 0; j < PANEL_VERTICALS.length - 1; j++) {
        add("batten", PANEL_VERTICALS[j][1], PANEL_VERTICALS[j + 1][0], top - BATTEN_W, top, FRAME_D, FRAME_D + PANEL_INNER_D);
      }
    }

    if (hole) {
      // jambs, lintel and (windows) sill in the frame plane
      const u0 = hole.u0 - FRAME_START, u1 = hole.u1 - FRAME_START;
      add("frame", u0 - MEMBER_W, u0, 0, clear, 0, FRAME_D, false);
      add("frame", u1, u1 + MEMBER_W, 0, clear, 0, FRAME_D, false);
      if (hole.y1 + MEMBER_W < clear) add("frame", u0, u1, hole.y1, hole.y1 + MEMBER_W, 0, FRAME_D, false);
      if (hole.y0 > 0) add("frame", u0, u1, hole.y0 - MEMBER_W, hole.y0, 0, FRAME_D, false);
    }
  }
  return out;
}
