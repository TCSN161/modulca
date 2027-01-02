/**
 * Furniture seen from above, drawn by us at real size (no symbol is taken from
 * a library or a book). Local frame, cm: the back of the piece is at y = 0,
 * the side you use it from at y = d. `drawFurniture` picks one by label.
 */
import { Pen, seeded } from "./pen";

type Draw = (p: Pen, w: number, d: number) => void;

const laptop = (p: Pen, cx: number, y: number) => {
  p.path(`M${cx - 15} ${y}h30l2.5 21h-35z`, "metal", 2).rect(cx - 15, y - 3, 30, 3.4, "screen", 1, 2);
  p.rect(cx - 12, y + 4, 24, 8, null, 1, 3).rect(cx - 4, y + 14, 8, 4.5, null, 1, 3);
};
const lamp = (p: Pen, x: number, y: number) => p.circle(x, y, 7, "dark", 2).line(x + 4, y + 4, x + 15, y + 15).circle(x + 17, y + 17, 5, "accent", 2);
const mug = (p: Pen, x: number, y: number) => p.circle(x, y, 4, "white", 2).circle(x, y, 2.6, "woodDark", 3).path(`M${x + 4} ${y - 1.5}q4 1.5 0 3.5`);
const books = (p: Pen, x: number, y: number) => p.rect(x, y, 20, 14, "blanket", 1, 2).rect(x + 2, y - 2, 17, 13, "linen", 1, 2).line(x + 5, y, x + 5, y + 10, 3);
const tap = (p: Pen, cx: number, y: number) => p.circle(cx, y, 2.6, "metal", 2).path(`M${cx} ${y}v11`, null, 1);

const desk: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "wood", 2).grain(0, 0, w, d);
  laptop(p, w / 2, d * 0.42);
  if (w >= 115) lamp(p, 11, 11);
  if (w >= 115) books(p, w - 30, 9);
  if (w >= 140) p.rect(w - 36, d * 0.5, 21, 29.7 * 0.8, "white", 0, 2).line(w - 32, d * 0.5 + 6, w - 19, d * 0.5 + 6, 3).line(w - 32, d * 0.5 + 11, w - 19, d * 0.5 + 11, 3);
  if (w >= 140) mug(p, w / 2 - 28, d * 0.55);
};
const officeChair: Draw = (p, w, d) => {
  const cx = w / 2, cy = d / 2 + 2, r = Math.min(w, d) / 2;
  for (let i = 0; i < 5; i++) { // five-star base
    const a = (Math.PI * 2 * i) / 5 + Math.PI / 2, x = cx + r * 0.9 * Math.cos(a), y = cy + r * 0.9 * Math.sin(a);
    p.line(cx, cy, x, y, 2).circle(x, y, 2.4, "dark", 2);
  }
  p.rect(cx - r * 0.86, cy - r * 0.32, r * 0.24, r * 0.72, "dark", 3, 2).rect(cx + r * 0.62, cy - r * 0.32, r * 0.24, r * 0.72, "dark", 3, 2);
  p.rect(cx - r * 0.62, cy - r * 0.55, r * 1.24, r * 1.2, "fabric", 9);
  p.path(`M${cx - r * 0.72} ${cy - r * 0.42}Q${cx} ${cy - r * 1.2} ${cx + r * 0.72} ${cy - r * 0.42}L${cx + r * 0.58} ${cy - r * 0.26}Q${cx} ${cy - r * 0.88} ${cx - r * 0.58} ${cy - r * 0.26}Z`, "dark", 1);
};
const chair: Draw = (p, w, d) => {
  p.path(`M${w * 0.1} ${d * 0.16}H${w * 0.9}L${w * 0.97} ${d * 0.92}Q${w / 2} ${d * 1.04} ${w * 0.03} ${d * 0.92}Z`, "linen", 1);
  p.path(`M${w * 0.04} ${d * 0.2}Q${w / 2} ${-d * 0.1} ${w * 0.96} ${d * 0.2}L${w * 0.93} ${d * 0.29}Q${w / 2} ${d * 0.03} ${w * 0.07} ${d * 0.29}Z`, "wood", 1);
};
const stool: Draw = (p, w, d) => { const r = Math.min(w, d) / 2; p.circle(w / 2, d / 2, r, "wood").circle(w / 2, d / 2, r * 0.72, null, 3); };
const armchair: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "fabric", 9).rect(w * 0.17, d * 0.22, w * 0.66, d * 0.75, "fabricLight", 6, 2);
  p.path(`M${w * 0.17} ${d * 0.24}Q${w / 2} ${d * 0.1} ${w * 0.83} ${d * 0.24}`);
};
const sofa: Draw = (p, w, d) => {
  const arm = Math.min(16, w * 0.12), back = d * 0.24, n = Math.max(1, Math.round((w - 2 * arm) / 68)), s = (w - 2 * arm) / n;
  p.rect(0, 0, w, d, "fabric", 8).line(arm, back, arm, d - 3).line(w - arm, back, w - arm, d - 3);
  for (let i = 0; i < n; i++) p.rect(arm + i * s + 1, back, s - 2, d - back - 3, "fabricLight", 5, 2).rect(arm + i * s + 3, back * 0.3, s - 6, back * 0.95, "fabric", 6, 2);
  pillow(p, arm + 17, back + 13, -18, "accent");
  if (n > 1) pillow(p, w - arm - 17, back + 13, 14, "linen");
};
const pillow = (p: Pen, x: number, y: number, turn: number, m: "accent" | "linen") => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), r = 15;
  const q = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  const bend = (i: number) => { const a = q[i], b = q[(i + 1) % 4]; return `Q${((a[0] + b[0]) / 2) * 0.8 + x * 0.2} ${((a[1] + b[1]) / 2) * 0.8 + y * 0.2} ${b[0]} ${b[1]}`; };
  p.path(`M${q[0][0]} ${q[0][1]}${bend(0)}${bend(1)}${bend(2)}${bend(3)}Z`, m, 2);
};
const cornerSofa: Draw = (p, w, d) => {
  const seat = Math.min(85, d * 0.55), back = 18;
  p.path(`M6 0H${w - 6}Q${w} 0 ${w} 6V${d - 6}Q${w} ${d} ${w - 6} ${d}H${w - seat + 6}Q${w - seat} ${d} ${w - seat} ${d - 6}V${seat}H6Q0 ${seat} 0 ${seat - 6}V6Q0 0 6 0Z`, "fabric", 1);
  const n = Math.max(1, Math.round((w - seat) / 70)), s = (w - seat - 10) / n;
  for (let i = 0; i < n; i++) p.rect(10 + i * s, back, s - 2, seat - back - 3, "fabricLight", 5, 2);
  p.rect(w - seat + 2, back, seat - back - 2, d - back - 6, "fabricLight", 5, 2);
  pillow(p, 28, back + 14, -14, "accent"); pillow(p, w - back - 16, back + 16, 20, "linen");
};
const coffeeTable: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "wood", Math.min(w, d) * 0.16).grain(3, 3, w - 6, d - 6);
  books(p, w * 0.18, d / 2 - 6); mug(p, w * 0.76, d / 2);
};
const bowl = (p: Pen, x: number, y: number) => { p.circle(x, y, 10, "white", 2).circle(x, y, 7.5, null, 3); for (const [a, b] of [[-3, -2], [3, -1], [0, 3.4]]) p.circle(x + a, y + b, 2.7, "accent", 3); };
/** A desk that carries its own equipment (ticket screens): no laptop, lamp or books. */
const bareDesk: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2).grain(0, 0, w, d); };
const table: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "wood", 4).grain(0, 0, w, d);
  bowl(p, w / 2, d / 2);
};
const roundTable: Draw = (p, w, d) => {
  const r = Math.min(w, d) / 2;
  p.circle(w / 2, d / 2, r, "wood").circle(w / 2, d / 2, r - 3.5, null, 3);
  if (r > 25) bowl(p, w / 2, d / 2);
};
/** Closed low or tall unit: front edge, leaves, handles. */
const cabinet: Draw = (p, w, d) => {
  const n = Math.max(1, Math.round(w / 50));
  p.rect(0, 0, w, d, "wood", 1).line(0, d - 3, w, d - 3);
  for (let i = 0; i < n; i++) { if (i) p.line((w * i) / n, d - 3, (w * i) / n, d); p.line((w * (i + 0.5)) / n - 4, d + 1.5, (w * (i + 0.5)) / n + 4, d + 1.5, 1); }
};
const sideboard: Draw = (p, w, d) => { cabinet(p, w, d); leaves(p, w * 0.24, d * 0.45, Math.min(12, d * 0.36), 3); if (w > 60) books(p, w * 0.6, d * 0.3); };
const drawers: Draw = (p, w, d) => p.rect(0, 0, w, d, "white", 2).line(0, d - 3, w, d - 3).line(w / 2 - 6, d + 1.5, w / 2 + 6, d + 1.5, 1).rect(5, 5, w - 10, d - 13, null, 1, 3);
const shelf: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "wood", 0).rect(2, 2, w - 4, d - 2, "woodDark", 0, 2);
  const rnd = seeded(Math.round(w + d)), mats = ["linen", "blanket", "accent", "white", "fabric"] as const;
  for (let x = 4, i = 0; x < w - 7; i++) {
    const t = 2.6 + rnd() * 3, deep = d * (0.5 + rnd() * 0.25);
    if (rnd() > 0.13) p.rect(x, d - 3 - deep, t, deep, mats[i % 5], 0, 3); else x += 5;
    x += t + 0.4;
  }
};
const bed: Draw = (p, w, d) => {
  const two = w >= 130, m = 3;
  p.rect(0, 0, w, d, "woodDark", 2).rect(m, 6, w - 2 * m, d - 6 - m, "white", 5, 2);
  const pw = two ? (w - 2 * m - 12) / 2 : w - 2 * m - 12;
  for (let i = 0; i < (two ? 2 : 1); i++) {
    const x = m + 4 + i * (pw + 4);
    p.path(`M${x + 4} 11Q${x + pw / 2} 14 ${x + pw - 4} 11Q${x + pw + 2} 28 ${x + pw - 4} 45Q${x + pw / 2} 42 ${x + 4} 45Q${x - 2} 28 ${x + 4} 11Z`, "linen", 2);
    p.path(`M${x + 9} 16q4 5 3 10M${x + pw - 9} 40q-5 -4 -4 -9`, null, 3);
  }
  const y = 60;
  p.path(`M${m} ${y}H${w - m}V${d - 8}Q${w - m} ${d - m} ${w - m - 5} ${d - m}H${m + 5}Q${m} ${d - m} ${m} ${d - 8}Z`, "blanket", 1);
  p.path(`M${m} ${y}H${w - m}V${y + 20}Q${w * 0.6} ${y + 25} ${m} ${y + 18}Z`, "linen", 2);
  p.path(`M${w * 0.22} ${y + 38}q8 30 -3 62M${w * 0.7} ${y + 34}q-9 40 6 78M${w * 0.47} ${d - 34}q5 14 0 28`, null, 3);
};
const nightstand: Draw = (p, w, d) => { const r = Math.min(w, d) * 0.28; p.rect(0, 0, w, d, "wood", 2).circle(w / 2, d / 2, r, "linen", 2).circle(w / 2, d / 2, r * 0.4, "accent", 3); };
const wardrobe: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "white", 0).rect(2, 2, w - 4, d - 7, "stone", 0, 2).line(3, d * 0.46, w - 3, d * 0.46);
  const rnd = seeded(Math.round(w)), n = Math.round(w / 7), mats = ["blanket", "linen", "accent", "fabric"] as const;
  for (let i = 1; i < n; i++) { if (rnd() < 0.22) continue; const x = (w * i) / n, t = (rnd() - 0.5) * 3.5; p.path(`M${x + t} ${d * 0.15}L${x - t + 2} ${d * 0.16}L${x - t + 2} ${d * 0.77}L${x + t} ${d * 0.76}Z`, mats[i % 4], 3); }
  p.rect(0, d - 4.5, w / 2 + 2, 2, "white", 0, 2).rect(w / 2 - 2, d - 2.3, w / 2 + 2, 2, "white", 0, 2);
};
const counter: Draw = (p, w, d) => p.rect(0, 0, w, d, "stone", 0).line(0, d - 2.5, w, d - 2.5, 3);
const sink: Draw = (p, w, d) => {
  counter(p, w, d);
  const b = Math.min(42, w * 0.52), x = w - b - 7, y = d * 0.24, h = d * 0.56;
  p.rect(4, y - 4, w - 8, h + 8, "metal", 4, 2).rect(x, y, b, h, "white", 5, 2).circle(x + b / 2, y + h / 2, 2.4, "metal", 3);
  for (let i = 9; i < x - 3; i += 5) p.line(i, y + 1, i, y + h - 1, 3);
  tap(p, x + b / 2, y - 6);
};
const hob: Draw = (p, w, d) => {
  counter(p, w, d);
  const x = 3, y = d * 0.12, W = w - 6, H = d * 0.74;
  p.rect(x, y, W, H, "screen", 3, 2);
  for (const [a, b, r] of [[0.28, 0.27, 0.13], [0.72, 0.27, 0.17], [0.28, 0.68, 0.17], [0.72, 0.68, 0.13]]) p.circle(x + W * a, y + H * b, W * r, "dark", 2).circle(x + W * a, y + H * b, W * r * 0.5, null, 3);
};
const fridge: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "white", 2).line(0, d - 5, w, d - 5).line(w - 7, d + 1.5, w - 20, d + 1.5, 1);
  for (const a of [0, 60, 120]) { const c = Math.cos((a * Math.PI) / 180) * 9, s = Math.sin((a * Math.PI) / 180) * 9; p.line(w / 2 - c, d / 2 - s, w / 2 + c, d / 2 + s, 2); }
};
const washer: Draw = (p, w, d) => p.rect(0, 0, w, d, "white", 3).line(0, d * 0.2, w, d * 0.2).circle(w * 0.16, d * 0.1, 2.5, "metal", 3).circle(w / 2, d * 0.6, Math.min(w, d) * 0.29, "glass", 2).circle(w / 2, d * 0.6, Math.min(w, d) * 0.21, null, 3);
const toilet: Draw = (p, w, d) => {
  const cx = w / 2, t = Math.min(19, d * 0.28), b = Math.min(w * 0.46, 19);
  p.rect(cx - Math.min(w, 40) / 2, 0, Math.min(w, 40), t, "white", 3).rect(cx - 4, t * 0.36, 8, 4, null, 2, 3);
  p.path(`M${cx - b * 0.72} ${t}H${cx + b * 0.72}C${cx + b * 1.25} ${t + (d - t) * 0.5} ${cx + b * 0.8} ${d} ${cx} ${d}C${cx - b * 0.8} ${d} ${cx - b * 1.25} ${t + (d - t) * 0.5} ${cx - b * 0.72} ${t}Z`, "white", 1);
  p.oval(cx, t + (d - t) * 0.55, b * 0.62, (d - t) * 0.33, "water", 2);
};
const basin: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "stone", 2);
  p.oval(w / 2, d * 0.57, Math.min(w * 0.36, 25), d * 0.29, "white", 1).oval(w / 2, d * 0.57, Math.min(w * 0.3, 21), d * 0.22, "water", 3).circle(w / 2, d * 0.57, 1.8, "metal", 3);
  tap(p, w / 2, d * 0.16);
};
const shower: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "water", 1).rect(4, 4, w - 8, d - 8, "white", 3, 2);
  for (const [x, y] of [[4, 4], [w - 4, 4], [4, d - 4], [w - 4, d - 4]]) p.line(x, y, w / 2, d / 2, 3);
  p.circle(w / 2, d / 2, 4.5, "metal", 2).circle(w / 2, 15, 9, "metal", 2).circle(w / 2, 15, 6, null, 3).line(w / 2, 0, w / 2, 6, 1);
};
const tub: Draw = (p, w, d) => {
  const wide = w >= d, r = Math.min(w, d);
  p.rect(0, 0, w, d, "white", r * 0.3).rect(6, 6, w - 12, d - 12, "water", r * 0.26, 2);
  const [x, y] = wide ? [w - 24, d / 2] : [w / 2, 24];
  p.circle(x, y, 2.6, "metal", 2); tap(p, wide ? w - 5 : w / 2, wide ? d / 2 - 5 : 3);
};
/** Slats along the longer side: benches, decks boxes, sun loungers. */
const slats: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "wood", 2);
  const along = w >= d, n = Math.max(2, Math.round((along ? d : w) / 11));
  for (let i = 1; i < n; i++) if (along) p.line(0, (d * i) / n, w, (d * i) / n, 3); else p.line((w * i) / n, 0, (w * i) / n, d, 3);
};
const lounger: Draw = (p, w, d) => { slats(p, w, d); p.rect(5, 5, w - 10, d - 10, "linen", 5, 2).line(5, d * 0.32, w - 5, d * 0.32).rect(w * 0.2, 9, w * 0.6, d * 0.12, "accent", 5, 2); };
const screen: Draw = (p, w, d) => p.rect(0, 0, w, Math.max(4, d), "screen", 1);
const tvUnit: Draw = (p, w, d) => { cabinet(p, w, d); p.rect(w * 0.14, d * 0.25, w * 0.72, 5, "screen", 1, 2).rect(w / 2 - 9, d * 0.25 + 5, 18, 5, "dark", 1, 3); };
const workbench: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1).grain(0, 0, w, d).line(0, d * 0.2, w, d * 0.2).rect(w * 0.08, d * 0.62, 20, 16, "metal", 1, 2).line(w * 0.08 + 10, d * 0.62 + 16, w * 0.08 + 10, d + 3, 1).path(`M${w * 0.55} ${d * 0.5}l26 8M${w * 0.55 + 24} ${d * 0.5 + 2}l6 11`, null, 1); };
const heater: Draw = (p, w, d) => { p.rect(0, 0, w, d, "dark", 3); const r = seeded(5); for (let i = 0; i < 16; i++) p.oval(8 + r() * (w - 16), 8 + r() * (d - 16), 4 + r() * 2, 3 + r() * 2, "stone", 2, r() * 90); };
const grill: Draw = (p, w, d) => { p.rect(0, 0, w, d, "dark", 5); for (let x = 8; x < w - 6; x += 5) p.line(x, 6, x, d - 10, 3); p.line(8, d + 1, w - 8, d + 1, 1); };
const rug: Draw = (p, w, d) => { p.rect(0, 0, w, d, "rug", 1, 2).rect(5, 5, w - 10, d - 10, null, 0, 3).rect(9, 9, w - 18, d - 18, null, 0, 3); };
const partition: Draw = (p, w, d) => p.rect(0, 0, w, d, "glass", 0);
const easel: Draw = (p, w, d) => p.path(`M${w * 0.12} ${d * 0.3}H${w * 0.88}V${d * 0.42}H${w * 0.12}Z`, "white", 1).path(`M${w * 0.24} ${d * 0.42}L${w * 0.1} ${d}M${w * 0.76} ${d * 0.42}L${w * 0.9} ${d}M${w / 2} ${d * 0.3}V0`, null, 1);

/** An inner wall, cut by the plan: filled like the other walls of the coloured plan, a heavy outline on the technical one. */
const innerWall: Draw = (p, w, d) => p.rect(0, 0, w, d, p.color ? "wall" : "paper", 0, p.color ? 3 : 1);

/** The fixed glass of a shower, on its right or left hand end ("Rain Shower": left). */
export function showerGlass(p: Pen, w: number, d: number, label: string): void {
  p.rect(/rain/i.test(label) ? 0 : w - 3, 0, 3, d, "screen", 0, 1);
}
/** The leaf of an inner door standing open, and the quarter circle it closes on (towards y+). `hingeRight`: the end it turns on. */
export function innerDoor(p: Pen, w: number, d: number, hingeRight: boolean): void {
  const hinge = hingeRight ? w : 0, free = hingeRight ? 0 : w;
  p.path(`M${free} 0A${w} ${w} 0 0 ${hingeRight ? 0 : 1} ${hinge} ${w}`, null, 3).rect(0, 0, w, d, "wood", 0, 2);
}

/** A plant from above: leaves in two rings around the stem. */
export function leaves(p: Pen, x: number, y: number, r: number, seed: number) {
  const rnd = seeded(seed);
  for (const [n, k, m] of [[9, 1, "greenDark"], [7, 0.68, "green"], [5, 0.4, "greenLight"]] as const) for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * (i + rnd() * 0.5)) / n, L = r * k * (0.85 + rnd() * 0.2), b = L * 0.27;
    const c = Math.cos(a), s = Math.sin(a), pt = (u: number, v: number) => `${(x + u * c - v * s).toFixed(1)} ${(y + u * s + v * c).toFixed(1)}`;
    p.path(`M${pt(0, 0)}Q${pt(L * 0.5, b)} ${pt(L, 0)}Q${pt(L * 0.5, -b)} ${pt(0, 0)}Z`, m, r > 15 ? 2 : 3);
    if (r > 15) p.path(`M${pt(L * 0.15, 0)}L${pt(L * 0.8, 0)}`, null, 3);
  }
}
const planter: Draw = (p, w, d) => { const r = Math.min(w, d) / 2; p.circle(w / 2, d / 2, r * 0.68, "pot"); leaves(p, w / 2, d / 2, r, Math.round(w)); };

const plain: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1).rect(3, 3, w - 6, d - 6, null, 1, 3); };

/** Business pieces (businessLayouts.ts). */
const griddle: Draw = (p, w, d) => { p.rect(0, 0, w, d, "metal", 1).circle(w / 4, d * 0.32, 9, null, 2).circle(w / 4, d * 0.7, 9, null, 2).rect(w / 2 + 2, 6, w / 2 - 8, d - 14, null, 1, 2); };
const fryer: Draw = (p, w, d) => { p.rect(0, 0, w, d, "metal", 1); for (const x of [3, w / 2 + 1]) p.rect(x, 8, w / 2 - 4, d - 18, null, 1, 2).line(x + w / 4 - 2, d - 10, x + w / 4 - 2, d); };
const urns: Draw = (p, w, d) => { for (const x of [w / 4, (w * 3) / 4]) p.circle(x, d / 2, Math.min(d / 2, w / 4) * 0.85, "metal").circle(x, d / 2, 2.5, null, 2); };
const terminal: Draw = (p, w, d) => { p.rect(0, d * 0.3, w * 0.62, 4, "metal", 1, 2).rect(w * 0.7, d * 0.2, w * 0.28, d * 0.6, "metal", 1, 2); };

/** Corners closed off by two runs, reached from above: waste opening, or a lift-up lid (with the water heater in it). */
const wasteCorner: Draw = (p, w, d) => { counter(p, w, d); p.circle(w / 2, d / 2, 12, null, 2).circle(w / 2, d / 2, 9.5, null, 3); };
const lidCorner: Draw = (p, w, d) => { counter(p, w, d); p.rect(8, 8, w - 16, d - 16, null, 1, 2).line(w / 2 - 6, d - 12, w / 2 + 6, d - 12, 2); };
const boilerCorner: Draw = (p, w, d) => { lidCorner(p, w, d); p.circle(w / 2, d / 2, 14, null, 3); };

/** Pieces of the public models (useLayouts.ts). */
const piano: Draw = (p, w, d) => { p.rect(0, 0, w, d, "dark", 1).rect(4, d * 0.5, w - 8, d * 0.42, "white", 1, 2); for (let x = 8; x < w - 6; x += 6) p.line(x, d * 0.5, x, d * 0.92, 3); };
const speaker: Draw = (p, w, d) => { p.rect(0, 0, w, d, "dark", 2).circle(w / 2, d * 0.62, w * 0.28, null, 2); };
const guitar: Draw = (p, w, d) => { p.circle(w * 0.34, d / 2, w * 0.3, "wood").circle(w * 0.34, d / 2, w * 0.1, null, 2).rect(w * 0.6, d / 2 - 2, w * 0.4, 4, "wood", 1, 2); };
const tank: Draw = (p, w, d) => { p.circle(w / 2, d / 2, Math.min(w, d) * 0.47, "white").circle(w / 2, d / 2, Math.min(w, d) * 0.16, null, 2); };
const panelBox: Draw = (p, w, d) => { p.rect(0, 0, w, d, "metal", 1).line(0, 0, w, d, 3).line(w, 0, 0, d, 3); };
/** Nose at the front (bottom). */
const car: Draw = (p, w, d) => {
  p.rect(0, 0, w, d, "metal", Math.min(w, d) * 0.22).rect(w * 0.13, d * 0.26, w * 0.74, d * 0.42, "white", 10, 2);
  p.line(w * 0.1, d * 0.74, w * 0.9, d * 0.74, 2).line(w * 0.14, d * 0.12, w * 0.86, d * 0.12, 2).line(w * 0.13, d * 0.47, w * 0.87, d * 0.47, 3);
};

/** Firms and two kiosks (firmLayouts.ts, businessLayouts.ts). */
const gelato: Draw = (p, w, d) => { p.rect(0, 0, w, d, "metal", 1); for (let i = 0; i < 12; i++) p.rect(3 + (i % 6) * ((w - 6) / 6), 4 + Math.floor(i / 6) * (d / 2 - 3), (w - 6) / 6 - 2, d / 2 - 6, i % 2 ? "white" : null, 3, 2); };
const tapTower: Draw = (p, w, d) => { p.rect(0, d * 0.3, w, d * 0.35, "metal", 3); for (const x of [0.15, 0.5, 0.85]) p.circle(w * x, d * 0.75, 1.8, null, 2); };
const kegs: Draw = (p, w, d) => { for (let i = 0; i < 6; i++) p.circle((w / 6) * (1 + 2 * (i % 3)), (d / 4) * (i < 3 ? 1 : 3), Math.min(w / 6, d / 4) * 0.94, "metal").circle((w / 6) * (1 + 2 * (i % 3)), (d / 4) * (i < 3 ? 1 : 3), 4, null, 2); };
const twoScreens: Draw = (p, w) => { p.rect(1, 5, w / 2 - 3, 3, "screen", 1, 2).rect(w / 2 + 2, 5, w / 2 - 3, 3, "screen", 1, 2).rect(w * 0.3, 14, w * 0.4, 9, null, 1, 3); };
const planTable: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2); for (const x of [w * 0.08, w * 0.52]) p.rect(x, d * 0.2, w * 0.4, d * 0.58, "white", 0, 2).rect(x + 6, d * 0.3, w * 0.24, d * 0.38, null, 0, 3); };
const workwear: Draw = (p, w, d) => { shelf(p, w, d); for (let i = 0; i < 4; i++) p.circle((w / 8) * (1 + 2 * i), d * 0.5, 9, "accent", 2); };
const doubleDesk: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2).grain(0, 0, w, d); laptop(p, w / 4, d * 0.42); laptop(p, (w * 3) / 4, d * 0.42); };

/** Small shops (shopLayouts.ts). */
const goods = (kind: "accent" | "green" | null, r: number, n: number): Draw => (p, w, d) => { shelf(p, w, d); for (let i = 0; i < n; i++) p.circle((w / (2 * n)) * (1 + 2 * i), d * 0.55, r, kind, 2); };
const printRows: Draw = (p, w, d) => { shelf(p, w, d); for (let x = 6; x < w - 8; x += 14) p.rect(x, d * 0.4, 11, d * 0.45, "white", 0, 3); };
const till: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2).rect(w * 0.56, d * 0.38, w * 0.24, 4, "screen", 1, 2).rect(w * 0.1, d * 0.3, w * 0.2, d * 0.4, "white", 1, 3); };
const plinths: Draw = (p, w, d) => { p.rect(0, 0, w * 0.48, d, "white", 1).rect(w * 0.52, 0, w * 0.48, d, "white", 1).circle(w * 0.24, d / 2, d * 0.22, "accent", 2).circle(w * 0.76, d / 2, d * 0.3, null, 2); };
const showBench: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1); for (const x of [0.22, 0.5, 0.78]) p.circle(w * x, d / 2, d * 0.18, "accent", 2); };
const flowerSteps: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1).line(0, d / 3, w, d / 3, 3).line(0, (d * 2) / 3, w, (d * 2) / 3, 3); for (let i = 0; i < 15; i++) p.circle((w / 10) * (1 + 2 * (i % 5)), (d / 6) * (1 + 2 * Math.floor(i / 5)), d / 7.5, i % 2 ? "accent" : "green", 2); };
const turning: Draw = (p, w, d) => { p.circle(w / 2, d / 2, w / 2 - 1, null, 2).rect(w * 0.2, d * 0.2, w * 0.6, d * 0.6, "white", 0, 2).circle(w / 2, d / 2, 2, null, 2); };
const weighing: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2).rect(w / 2 - 15, d * 0.28, 30, d * 0.44, "metal", 2); };
const crates: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1); for (let i = 0; i < 4; i++) { const x = (i % 2) * (w / 2) + 4, y = Math.floor(i / 2) * (d / 2) + 4; p.rect(x, y, w / 2 - 8, d / 2 - 8, null, 1, 2); for (let k = 0; k < 10; k++) p.circle(x + 7 + (k % 5) * ((w / 2 - 22) / 4), y + 9 + Math.floor(k / 5) * (d / 2 - 26), 5, i % 2 ? "green" : "accent", 3); } };

/** Rooms for services (serviceLayouts.ts). */
const station: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 2).rect(w * 0.18, 1, w * 0.64, 3, "screen", 1, 2).circle(w * 0.86, d * 0.6, 4, "metal", 2); };
const barberChair: Draw = (p, w, d) => { p.rect(w * 0.14, d * 0.05, w * 0.72, d * 0.62, "accent", 8).rect(w * 0.18, d * 0.04, w * 0.64, d * 0.14, null, 4, 2).rect(0, d * 0.18, w * 0.1, d * 0.42, "dark", 3, 2).rect(w * 0.9, d * 0.18, w * 0.1, d * 0.42, "dark", 3, 2).rect(w * 0.2, d * 0.84, w * 0.6, d * 0.14, "metal", 2, 2); };
const washUnit: Draw = (p, w, d) => { p.rect(0, 0, w, d * 0.36, "white", 4).circle(w / 2, d * 0.19, w * 0.27, null, 2).circle(w / 2, d * 0.19, 2.5, null, 2).rect(w * 0.1, d * 0.38, w * 0.8, d * 0.4, "accent", 6).rect(w * 0.14, d * 0.8, w * 0.72, d * 0.19, "accent", 5, 2); };
const towels: Draw = (p, w, d) => { shelf(p, w, d); for (let x = 6; x < w - 14; x += 20) p.rect(x, d * 0.36, 15, d * 0.5, "white", 3, 3); };
const massage: Draw = (p, w, d) => { p.rect(0, 0, w, d, "white", 6).circle(w / 2, d * 0.09, w * 0.16, null, 2).rect(1, d * 0.68, w - 2, d * 0.3, "accent", 5, 2); };
const yogaShelf: Draw = (p, w, d) => { shelf(p, w, d); for (let i = 0; i < 6; i++) p.circle((w / 12) * (1 + 2 * i), d * 0.6, 5, "accent", 2); };
const pots: Draw = (p, w, d) => { for (const x of [0.2, 0.5, 0.8]) leaves(p, w * x, d * 0.5, d * 0.46, Math.round(w * x)); };
const yogaMat: Draw = (p, w, d) => { p.rect(0, 0, w, d, "accent", 2).line(3, d - 5, w - 3, d - 5, 3); };
const backdrop: Draw = (p, w, d) => { p.rect(0, d * 0.34, w, d * 0.4, "white", 3).line(0, 0, 0, d, 2).line(w, 0, w, d, 2); };
const studioLight: Draw = (p, w, d) => { p.circle(w / 2, d / 2, 2.5, null, 2).rect(0, d * 0.2, w, d * 0.5, "dark", 2).rect(3, d * 0.72, w - 6, 3, "white", 1, 2); };
const tripod: Draw = (p, w, d) => { for (const a of [90, 210, 330]) { const t = (a * Math.PI) / 180; p.line(w / 2, d / 2, w / 2 + Math.cos(t) * w * 0.46, d / 2 - Math.sin(t) * d * 0.46, 2); } p.rect(w / 2 - 8, d / 2 - 5, 16, 10, "dark", 2).rect(w / 2 - 4, d / 2 + 5, 8, 7, "metal", 1, 2); };
const podcast: Draw = (p, w, d) => { p.circle(w / 2, d / 2, w / 2 - 1, "wood"); for (const s of [0.28, 0.72]) p.line(w / 2, d * 0.24, w * s, d / 2, 2).circle(w * s, d / 2, 4, "dark", 2); p.rect(w / 2 - 9, d / 2 - 8, 18, 16, "metal", 2, 2); };
const petBath: Draw = (p, w, d) => { p.rect(0, 0, w, d, "white", 3).rect(w * 0.06, d * 0.14, w * 0.88, d * 0.76, null, 8, 2).circle(w * 0.72, d * 0.14, 3, "metal", 2).circle(w / 2, d * 0.55, 2.5, null, 2); };
const steps: Draw = (p, w, d) => { p.rect(0, 0, w, d, "wood", 1).line(0, d / 2, w, d / 2, 2); };
const groomTable: Draw = (p, w, d) => { p.rect(0, 0, w, d, "green", 3).rect(3, 3, w - 6, d - 6, null, 2, 3).circle(w * 0.94, d * 0.1, 2.5, "metal", 2).line(w * 0.94, d * 0.1, w * 0.55, d * 0.34, 2); };
const partsShelf: Draw = (p, w, d) => { shelf(p, w, d); for (let i = 0; i < 5; i++) { const x = (w / 10) * (1 + 2 * i); if (i % 2) p.rect(x - 9, d * 0.34, 18, d * 0.5, "wood", 1, 2); else p.circle(x, d * 0.58, 9, null, 2); } };
const compressor: Draw = (p, w, d) => { p.rect(w * 0.08, d * 0.06, w * 0.84, d * 0.88, "accent", 8).rect(w * 0.22, d * 0.2, w * 0.56, d * 0.4, "dark", 2, 2); };
/** A bicycle seen from above, held at the seat post. */
const bike: Draw = (p, w, d) => { p.circle(w / 2, d * 0.3, 16, "metal", 2).rect(0, d / 2 - 2, w * 0.38, 4, "dark", 2).rect(w * 0.62, d / 2 - 2, w * 0.38, 4, "dark", 2).line(w * 0.2, d / 2, w * 0.8, d / 2, 1).rect(w * 0.28, d / 2 - 6, w * 0.14, 12, "wood", 5, 2).line(w * 0.71, 2, w * 0.71, d - 2, 1); };

/** First match wins. */
const SYMBOLS: [RegExp, Draw][] = [
  [/stage piano/i, piano], [/speaker/i, speaker], [/guitar/i, guitar], [/buffer tank/i, tank], [/battery cabinet|electrical cabinet/i, panelBox], [/^car$/i, car],
  [/gelato/i, gelato], [/lemonade/i, urns], [/beer tap/i, tapTower], [/kegs/i, kegs], [/monitor pair/i, twoScreens], [/plan table/i, planTable], [/workwear/i, workwear], [/double desk/i, doubleDesk],
  [/ceramics shelf/i, goods("accent", 6, 6)], [/plant shelf/i, goods("green", 9, 5)], [/souvenir shelf/i, goods(null, 5, 7)], [/jar shelf/i, goods("accent", 5, 8)], [/magazine wall|leaflet wall/i, printRows],
  [/till counter|information counter|bouquet bench/i, till], [/display plinths/i, plinths], [/window bench/i, showBench], [/flower stand/i, flowerSteps], [/postcard stand/i, turning], [/dairy cooler/i, fridge], [/weighing table/i, weighing], [/produce crates/i, crates],
  [/barber station/i, station], [/barber chair/i, barberChair], [/wash unit/i, washUnit], [/towel shelf/i, towels], [/potted plants/i, pots], [/massage table/i, massage], [/yoga shelf/i, yogaShelf], [/studio mat/i, yogaMat], [/paper backdrop/i, backdrop], [/paper sweep/i, plain],
  [/studio light/i, studioLight], [/camera tripod/i, tripod], [/podcast table/i, podcast], [/pet bath/i, petBath], [/pet step/i, steps], [/grooming table/i, groomTable], [/parts shelf/i, partsShelf], [/air compressor/i, compressor], [/repair stand/i, bike],
  [/waste corner/i, wasteCorner], [/storage corner/i, lidCorner], [/boiler corner/i, boilerCorner],
  [/griddle/i, griddle], [/fryer/i, fryer], [/drink urns/i, urns], [/ticket terminal/i, terminal],
  [/under-counter fridge|fridge/i, fridge], [/sauna heater/i, heater], [/sauna bench|changing bench|picnic|slat/i, slats],
  [/office chair|desk chair/i, officeChair], [/lounger/i, lounger], [/armchair|lounge chair|outdoor chair/i, armchair], [/\bchair\b/i, chair], [/stool/i, stool],
  [/l-sofa/i, cornerSofa], [/sofa/i, sofa], [/coffee table/i, coffeeTable], [/side table/i, roundTable], [/round table/i, roundTable],
  [/workbench/i, workbench], [/^bare desk/i, bareDesk], [/desk/i, desk], [/console table|media console|tv unit/i, tvUnit], [/\btable\b/i, table],
  [/headboard|shelf|shelves|shelving|bookcase/i, shelf], [/daybed|\bbed\b/i, bed], [/nightstand/i, nightstand], [/wardrobe/i, wardrobe],
  [/kitchen sink|sink cabinet|utility sink/i, sink], [/stove|hob/i, hob], [/counter|corner cabinet|coffee cabinet|island/i, counter],
  [/toilet/i, toilet], [/vanity|basin/i, basin], [/shower/i, shower], [/\btub\b/i, tub], [/washer|dryer/i, washer],
  [/planter/i, planter], [/rug|runner|mat\b/i, rug], [/sideboard|shoe cabinet/i, sideboard], [/drawer unit|file cabinet/i, drawers],
  [/bench|deck box/i, slats], [/\btv\b|screen/i, screen], [/partition wall/i, innerWall], [/inner door/i, plain], [/partition/i, partition], [/grill|bbq/i, grill], [/easel/i, easel], [/cabinet/i, cabinet],
];

export const hasSymbol = (label: string) => SYMBOLS.some(([re]) => re.test(label));

/** Draw the piece in its local frame. `above`: hangs over the cut of the plan (wall shelf, mirror, boiler). */
export function drawFurniture(p: Pen, label: string, w: number, d: number, above = false): void {
  if (above) { p.above(0, 0, w, Math.max(d, 4)); return; }
  const draw = SYMBOLS.find(([re]) => re.test(label))?.[1] ?? plain;
  draw(p, w, d);
}
