/**
 * Small DOM-SVG drawing helpers in paper millimetres (pure, no hooks, so
 * svgToPdf can convert them). Dimensions are written in real centimetres,
 * the Romanian convention on 1:50 / 1:25 drawings.
 */
import type { ReactNode } from "react";
import { roNum } from "../conformity";

export type Translate = (text: string) => string;

/**
 * Changes the text translation for its subtree when svgToPdf converts it
 * (the reused app plan: furniture in Romanian, mm → cm). On screen: a plain <g>.
 */
export function TranslateScope({ children }: { translate: Translate; children: ReactNode }) {
  return <g>{children}</g>;
}

/** Free drawing area on the A3 sheet (left of / above the title block). */
export const AREA = { x: 25, y: 18, w: 380, h: 200, cx: 215, cy: 112 };

export const LW = { thin: 0.13, mid: 0.25, cut: 0.5, heavy: 0.7 };
export const FS = { small: 2.2, normal: 2.8, title: 4 };

/** Horizontal dimension line from x1 to x2 at height y; `cm` is the real length. */
/** White ground behind a dimension text that an axis or section line may cross (a rect, because the PDF has no paint order). */
function TextGround({ x, y, cm, on }: { x: number; y: number; cm: number; on?: boolean }) {
  const w = String(Math.round(cm)).length * FS.small * 0.56 + 0.8;
  return on ? <rect x={x - w / 2} y={y - FS.small * 0.78} width={w} height={FS.small * 0.88} fill="#fff" /> : null;
}

export function DimH({ x1, x2, y, cm, ext = 0, clear }: { x1: number; x2: number; y: number; cm: number; ext?: number; clear?: boolean }) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth={LW.thin} />
      {[x1, x2].map((x, i) => (
        <g key={i}>
          <line x1={x} y1={y - 1.2} x2={x} y2={y + 1.2 + ext} stroke="#000" strokeWidth={LW.thin} />
          <line x1={x - 0.9} y1={y + 0.9} x2={x + 0.9} y2={y - 0.9} stroke="#000" strokeWidth={LW.mid} />
        </g>
      ))}
      <TextGround x={(x1 + x2) / 2} y={y - 0.9} cm={cm} on={clear} />
      <text x={(x1 + x2) / 2} y={y - 0.9} fontSize={FS.small} textAnchor="middle">{String(Math.round(cm))}</text>
    </g>
  );
}

/** Vertical dimension at x from y1 (top) to y2 (bottom). Text written horizontally, left of the line. */
export function DimV({ x, y1, y2, cm, clear }: { x: number; y1: number; y2: number; cm: number; clear?: boolean }) {
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke="#000" strokeWidth={LW.thin} />
      {[y1, y2].map((y, i) => (
        <g key={i}>
          <line x1={x - 1.2} y1={y} x2={x + 1.2} y2={y} stroke="#000" strokeWidth={LW.thin} />
          <line x1={x - 0.9} y1={y + 0.9} x2={x + 0.9} y2={y - 0.9} stroke="#000" strokeWidth={LW.mid} />
        </g>
      ))}
      <TextGround x={x - 1.2 - String(Math.round(cm)).length * FS.small * 0.28} y={(y1 + y2) / 2 + 0.8} cm={cm} on={clear} />
      <text x={x - 1.2} y={(y1 + y2) / 2 + 0.8} fontSize={FS.small} textAnchor="end">{String(Math.round(cm))}</text>
    </g>
  );
}

/** Level text: "±0,00", "+2,10", "−0,40". */
export const levelRo = (v: number) => (Math.abs(v) < 0.005 ? "±0,00" : `${v > 0 ? "+" : "−"}${roNum(Math.abs(v))}`);

/** Level mark (triangle + "±0,00" / "+2,10" / "-0,40") pointing at y. */
export function Level({ x, y, value }: { x: number; y: number; value: number }) {
  const txt = levelRo(value);
  return (
    <g>
      <polygon points={`${x},${y} ${x - 1.5},${y - 2.2} ${x + 1.5},${y - 2.2}`} fill="none" stroke="#000" strokeWidth={LW.thin} />
      <line x1={x - 1.5} y1={y - 2.2} x2={x + 10} y2={y - 2.2} stroke="#000" strokeWidth={LW.thin} />
      <text x={x + 2} y={y - 2.9} fontSize={FS.small}>{txt}</text>
    </g>
  );
}

/** Leader + note text. */
/** Split a note at ", " into lines of at most `max` characters (5.23: long R10 build-up notes). */
export function wrapNote(text: string, max = 46): string[] {
  const lines: string[] = [];
  for (const part of text.split(", ")) {
    const last = lines.length - 1;
    if (last >= 0 && lines[last].length + 2 + part.length <= max) lines[last] += `, ${part}`;
    else lines.push(part);
  }
  return lines.map((l, i) => (i < lines.length - 1 ? `${l},` : l));
}

export function Note({ x, y, tx, ty, text }: { x: number; y: number; tx: number; ty: number; text: string }) {
  const anchor = tx >= x ? "start" : "end";
  return (
    <g>
      <circle cx={x} cy={y} r={0.4} fill="#000" />
      <line x1={x} y1={y} x2={tx} y2={ty} stroke="#000" strokeWidth={LW.thin} />
      {wrapNote(text).map((line, i) => (
        <text key={i} x={tx + (tx >= x ? 1 : -1)} y={ty + 0.8 + i * FS.small * 1.25} fontSize={FS.small} textAnchor={anchor}>{line}</text>
      ))}
    </g>
  );
}

/** Drawing caption under a view: title + scale. */
export function Caption({ x, y, title, scale }: { x: number; y: number; title: string; scale: string }) {
  return (
    <g>
      <text x={x} y={y} fontSize={FS.title} fontWeight="bold" textAnchor="middle">{title}</text>
      <line x1={x - 30} y1={y + 1.2} x2={x + 30} y2={y + 1.2} stroke="#000" strokeWidth={LW.mid} />
      <text x={x} y={y + 5} fontSize={FS.small} textAnchor="middle">{`scara ${scale}`}</text>
    </g>
  );
}

/** Vertical cladding boards (lambriu) inside a rectangle, every `step` mm. */
export function Boards({ x, y, w, h, step }: { x: number; y: number; w: number; h: number; step: number }) {
  const n = Math.floor(w / step);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={x + (i + 1) * step} y1={y} x2={x + (i + 1) * step} y2={y + h} stroke="#777" strokeWidth={0.08} />
      ))}
    </g>
  );
}

/** Diagonal hatch lines inside a rectangle (cut materials, concrete). */
export function Hatch({ x, y, w, h, step = 1.2 }: { x: number; y: number; w: number; h: number; step?: number }) {
  const lines: [number, number, number, number][] = [];
  for (let d = step; d < w + h; d += step) {
    const x1 = x + Math.max(0, d - h), y1 = y + Math.min(h, d);
    const x2 = x + Math.min(w, d), y2 = y + Math.max(0, d - w);
    lines.push([x1, y1, x2, y2]);
  }
  return <g>{lines.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#444" strokeWidth={0.08} />)}</g>;
}

/** Ground line with short earth hatch below. */
export function Ground({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const ticks = Math.floor((x2 - x1) / 2);
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth={LW.cut} />
      {Array.from({ length: ticks }, (_, i) => (
        <line key={i} x1={x1 + i * 2} y1={y + 1.5} x2={x1 + i * 2 + 1.5} y2={y} stroke="#000" strokeWidth={LW.thin} />
      ))}
    </g>
  );
}
