/** The furniture of a module as plan symbols, turned the way each piece faces. */
import type { Facing, FurnitureItem } from "../../layouts";
import { endAtInnerWall, isInnerDoor, isInnerWall } from "../../halfBathLayouts";
import { drawFurniture, innerDoor, showerGlass } from "./furniture";
import { sitter } from "./nature";
import { Pen, type PlanLook } from "./pen";

/** Above the horizontal cut of the plan (1.20 m), so drawn dashed. */
const CUT_M = 1.2;
const SIT_TURN: Record<Facing, number> = { north: 0, east: 90, south: 180, west: 270 };

/** A desk is used from the side its chair stands on, whatever its own `facing` says. */
function frontOf(f: FurnitureItem, all: FurnitureItem[]): Facing {
  if (!/desk/i.test(f.label)) return f.facing ?? "south";
  const cx = f.x + f.width / 2, cz = f.z + f.depth / 2;
  const seat = all.filter((o) => /office chair|desk chair/i.test(o.label))
    .map((o) => ({ dx: o.x + o.width / 2 - cx, dz: o.z + o.depth / 2 - cz }))
    .sort((a, b) => Math.hypot(a.dx, a.dz) - Math.hypot(b.dx, b.dz))[0];
  if (!seat || Math.hypot(seat.dx, seat.dz) > 1.3) return f.facing ?? "south";
  return Math.abs(seat.dx) / f.width > Math.abs(seat.dz) / f.depth ? (seat.dx > 0 ? "east" : "west") : seat.dz > 0 ? "south" : "north";
}


/** Items in metres from the module's outer corner, drawn in cm. */
export default function PlanFurnitureSymbols({ items, look, people = 0, weight }: { items: FurnitureItem[]; look: PlanLook; people?: number; weight?: number }) {
  const low = (f: FurnitureItem) => /rug|runner|mat\b/i.test(f.label) ? 0 : (f.mountY ?? 0) >= CUT_M ? 3 : /chair|stool/i.test(f.label) ? 1 : 2;
  // the wall over an inner door is above the cut and the doorway under it is what the plan shows
  const shown = items.filter((f) => !(isInnerWall(f.label) && f.mountY));
  const split = items.some((f) => isInnerWall(f.label));
  const equipped = items.some((f) => /ticket terminal|easel|monitor pair/i.test(f.label));
  const seats = items.filter((f) => /office chair/i.test(f.label)).slice(0, people);
  return (
    <g filter={look === "color" ? "url(#plan-shadow)" : undefined}>
      {shown.sort((a, b) => low(a) - low(b)).map((f) => {
        const x = f.x * 100, z = f.z * 100, w = f.width * 100, d = f.depth * 100;
        const front = frontOf(f, items), side = front === "east" || front === "west";
        const p = new Pen(look, weight);
        if (isInnerDoor(f.label)) innerDoor(p, side ? d : w, side ? w : d, endAtInnerWall(f, items, "right"));
        else drawFurniture(p, equipped && /desk/i.test(f.label) && !/chair/i.test(f.label) ? `Bare ${f.label}` : f.label, side ? d : w, side ? w : d, low(f) === 3);
        // a bathroom with its own hall is laid out around the glass: you step out on the other side
        if (split && /shower/i.test(f.label)) showerGlass(p, side ? d : w, side ? w : d, f.label);
        const at = { south: `translate(${x} ${z})`, north: `translate(${x + w} ${z + d}) rotate(180)`, east: `translate(${x} ${z + d}) rotate(-90)`, west: `translate(${x + w} ${z}) rotate(90)` }[front];
        return <g key={f.id} data-symbol={f.label} transform={at}>{p.out}</g>;
      })}
      {seats.map((f) => {
        const p = new Pen(look);
        sitter(p);
        return <g key={`p-${f.id}`} transform={`translate(${(f.x + f.width / 2) * 100} ${(f.z + f.depth / 2) * 100}) rotate(${SIT_TURN[f.facing ?? "south"]})`}>{p.out}</g>;
      })}
    </g>
  );
}
