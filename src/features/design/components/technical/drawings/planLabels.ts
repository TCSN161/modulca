/**
 * Where the texts of a plan go (1.09): a furniture name stays inside its own
 * rectangle and off anything standing on it (the coffee table on the rug),
 * and the room name goes to a free spot of the floor. A name that has no room
 * is left out rather than printed over another one.
 */
export interface Rect { x: number; y: number; w: number; h: number }
export interface PlanItem extends Rect { id: string; label: string }
export interface Label { x: number; y: number; size: number; lines: string[]; box: Rect }

/** Courier New: 0.6 em per character. */
const CHAR = 0.6, LINE = 1.15, PAD = 1.5;

export const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const width = (lines: string[], size: number) => Math.max(...lines.map((l) => l.length)) * CHAR * size;

/** "Coffee Table" → one line, then two. */
function splits(label: string): string[][] {
  const words = label.split(" ");
  const out = [[label]];
  for (let i = 1; i < words.length; i++) out.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  return out;
}

export function placeItemLabels(items: PlanItem[], maxSize: number, minSize = maxSize * 0.6): Map<string, Label> {
  const placed = new Map<string, Label>();
  const area = (r: Rect) => r.w * r.h;
  for (const it of [...items].sort((a, b) => area(a) - area(b))) {
    const above = items.filter((o) => o !== it && area(o) <= area(it) && overlaps(o, it));
    const label = (() => {
      for (let size = maxSize; size >= minSize - 1e-6; size -= (maxSize - minSize) / 4 || 1) {
        for (const lines of splits(it.label)) {
          const w = width(lines, size), h = lines.length * LINE * size;
          if (w > it.w - 2 * PAD || h > it.h - 2 * PAD) continue;
          const mid = it.y + (it.h - h) / 2;
          for (const top of [mid, it.y + PAD, it.y + it.h - PAD - h]) {
            const box = { x: it.x + (it.w - w) / 2, y: top, w, h };
            if (above.some((o) => overlaps(o, box)) || [...placed.values()].some((p) => overlaps(p.box, box))) continue;
            return { x: it.x + it.w / 2, y: top + size * 0.85, size, lines, box };
          }
        }
      }
      return null;
    })();
    if (label) placed.set(it.id, label);
  }
  return placed;
}

/** Top-left corner for a w × h text block in `room`, as near its centre as the obstacles allow; null = no free place. */
export function freeSpot(room: Rect, w: number, h: number, obstacles: Rect[]): Rect | null {
  const N = 24;
  let best: Rect | null = null, bestD = Infinity;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const box = { x: room.x + ((room.w - w) * i) / N, y: room.y + ((room.h - h) * j) / N, w, h };
    const d = Math.hypot(i - N / 2, j - N / 2);
    if (d < bestD && box.x >= room.x && box.y >= room.y && !obstacles.some((o) => overlaps(o, box))) { best = box; bestD = d; }
  }
  return best;
}
