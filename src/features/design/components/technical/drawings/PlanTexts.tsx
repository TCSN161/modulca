/** Furniture as plan symbols (a piece without its own symbol also gets its name), and the room name on a free spot of the floor (1.09). */
import type { FurnitureItem } from "../../../layouts";
import { roomParts } from "../../../halfBathLayouts";
import { hasSymbol } from "../../planSymbols/furniture";
import PlanFurnitureSymbols from "../../planSymbols/PlanFurnitureSymbols";
import { DIM_HALO } from "./dimensionText";
import { freeSpot, placeItemLabels, type PlanItem, type Rect } from "./planLabels";

export function PlanFurniture({ items, room, x, y, pxPerM, size, keepClear = [], tx = (s) => s }: {
  /** x / z from the module's outer corner, metres. */
  items: FurnitureItem[];
  /** Room name first, then its smaller lines (area, module). */
  room: string[];
  x: number; y: number; pxPerM: number;
  /** Largest text of a furniture name, px; the room name is 1.4 × that. */
  size: number;
  /** Lines or symbols the room name must not cross, px. */
  keepClear?: Rect[];
  tx?: (s: string) => string;
}) {
  // a split module (bathroom with its own hall): a name and an area in each part; the module's own lines go with the bathroom
  const parts = roomParts(items) ?? [{ type: null, x: 0.25, z: 0.25, width: 2.5, depth: 2.5, area: 0 }];
  const boxes: PlanItem[] = items.map((f) => ({ id: f.id, label: tx(f.label), x: x + f.x * pxPerM, y: y + f.z * pxPerM, w: f.width * pxPerM, h: f.depth * pxPerM }));
  const labels = placeItemLabels(boxes.filter((_, i) => !hasSymbol(items[i].label)), size);
  const block = (room: string[], k: number) => {
    const sizes = room.map((_, i) => size * k * (i ? 1 : 1.4));
    return { sizes, w: Math.max(...room.map((l, i) => l.length * 0.62 * sizes[i])), h: sizes.reduce((s, v) => s + v * 1.25, 0) };
  };
  const texts = [...labels.values()].map((l) => l.box);
  const find = (room: string[], floor: Rect) => {
    for (const obstacles of [[...boxes, ...keepClear], [...texts, ...keepClear], texts]) {
      for (const k of [1, 0.85, 0.7, 0.55]) {
        const b = block(room, k), at = freeSpot(floor, b.w, b.h, obstacles);
        if (at) return { ...b, at };
      }
    }
    return null;
  };
  const names = parts.map((p) => {
    const lines = p.type === null ? room : [tx(p.type === "bathroom" ? "Bathroom" : "Hallway").toUpperCase(), `${p.area.toFixed(2)} m²`, ...(p.type === "bathroom" ? room.slice(2) : [])];
    return { lines, name: find(lines, { x: x + p.x * pxPerM + 3, y: y + p.z * pxPerM + 3, w: p.width * pxPerM - 6, h: p.depth * pxPerM - 6 }) };
  });
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${pxPerM / 100})`}>
        <PlanFurnitureSymbols items={items} look="line" weight={Math.min(1, 100 / pxPerM)} />
      </g>
      {[...labels].map(([id, l]) => l.lines.map((t, k) => (
        <text key={`${id}-${k}`} data-label="furniture" x={l.x} y={l.y + k * l.size * 1.15} fontSize={l.size} textAnchor="middle" fill="#444" {...DIM_HALO}>{t}</text>
      )))}
      {names.map(({ lines, name }, n) => name && lines.map((t, i) => (
        <text key={`${n}-${i}`} data-label="room" x={name.at.x + name.w / 2} y={name.at.y + name.sizes.slice(0, i).reduce((s, v) => s + v * 1.25, 0) + name.sizes[i]}
          fontSize={name.sizes[i]} fontWeight={i ? undefined : "bold"} textAnchor="middle" fill={i ? "#555" : "#000"} {...DIM_HALO}>{t}</text>
      )))}
    </g>
  );
}
