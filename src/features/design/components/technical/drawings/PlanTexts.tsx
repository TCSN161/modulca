/** Furniture as plan symbols (a piece without its own symbol also gets its name), and the room name on a free spot of the floor (1.09). */
import type { FurnitureItem } from "../../../layouts";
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
  const wall = 0.25 * pxPerM, side = 3 * pxPerM;
  const floor: Rect = { x: x + wall + 3, y: y + wall + 3, w: side - 2 * wall - 6, h: side - 2 * wall - 6 };
  const boxes: PlanItem[] = items.map((f) => ({ id: f.id, label: tx(f.label), x: x + f.x * pxPerM, y: y + f.z * pxPerM, w: f.width * pxPerM, h: f.depth * pxPerM }));
  const labels = placeItemLabels(boxes.filter((_, i) => !hasSymbol(items[i].label)), size);
  const block = (k: number) => {
    const sizes = room.map((_, i) => size * k * (i ? 1 : 1.4));
    return { sizes, w: Math.max(...room.map((l, i) => l.length * 0.62 * sizes[i])), h: sizes.reduce((s, v) => s + v * 1.25, 0) };
  };
  const texts = [...labels.values()].map((l) => l.box);
  const find = () => {
    for (const obstacles of [[...boxes, ...keepClear], [...texts, ...keepClear], texts]) {
      for (const k of [1, 0.85, 0.7, 0.55]) {
        const b = block(k), at = freeSpot(floor, b.w, b.h, obstacles);
        if (at) return { ...b, at };
      }
    }
    return null;
  };
  const name = find();
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${pxPerM / 100})`}>
        <PlanFurnitureSymbols items={items} look="line" weight={Math.min(1, 100 / pxPerM)} />
      </g>
      {[...labels].map(([id, l]) => l.lines.map((t, k) => (
        <text key={`${id}-${k}`} data-label="furniture" x={l.x} y={l.y + k * l.size * 1.15} fontSize={l.size} textAnchor="middle" fill="#444" {...DIM_HALO}>{t}</text>
      )))}
      {name && room.map((t, i) => (
        <text key={i} data-label="room" x={name.at.x + name.w / 2} y={name.at.y + name.sizes.slice(0, i).reduce((s, v) => s + v * 1.25, 0) + name.sizes[i]}
          fontSize={name.sizes[i]} fontWeight={i ? undefined : "bold"} textAnchor="middle" fill={i ? "#555" : "#000"} {...DIM_HALO}>{t}</text>
      ))}
    </g>
  );
}
