/**
 * The pen the plan symbols are drawn with. One drawing, two looks:
 *  - "line": black on white, for technical plans (cut heavy, outline medium, detail fine);
 *  - "color": material colours and shadows, for the site and presentations.
 * Units are centimetres of the real object, so line weights scale with the plan.
 */
import type { ReactElement } from "react";

export type PlanLook = "line" | "color";

/** Material of a surface. In the "line" look every surface is paper white. */
const COLORS = {
  paper: "#FFFFFF", wood: "#CFA878", woodDark: "#9C7350", white: "#F6F4EF", stone: "#D9D5CC", metal: "#B9BDC0",
  dark: "#3E4246", screen: "#20262B", fabric: "#8C9A94", fabricLight: "#A9B5AF", linen: "#EFE9DD", blanket: "#7E8F9B",
  accent: "#C9803F", rug: "#DDD2BE", water: "#DCEBEE", glass: "#CFE3E8", green: "#7F9E5B", greenDark: "#5E7E42",
  greenLight: "#A3BC78", pot: "#B98662", wall: "#4A453F", skin: "#E3B48F", hair: "#4A372C", cloth: "#B65B42", cloth2: "#4F6F86",
} as const;
export type Material = keyof typeof COLORS;

/** 1 = outline, 2 = parts, 3 = fine detail; cm on the real object. */
type Level = 1 | 2 | 3;
const LINE = { 1: 1.5, 2: 0.9, 3: 0.5 } as const;

export class Pen {
  readonly out: ReactElement[] = [];
  /** `weight` thins the lines of a plan drawn large. */
  constructor(readonly look: PlanLook, readonly weight = 1) {}
  get color() { return this.look === "color"; }

  private style(m: Material | null, level: Level) {
    return {
      fill: m === null ? "none" : this.color ? COLORS[m] : COLORS.paper,
      stroke: this.color ? "#3A3029" : "#111111",
      strokeWidth: LINE[level] * this.weight,
      strokeOpacity: this.color ? { 1: 0.7, 2: 0.45, 3: 0.3 }[level] : 1,
      strokeLinejoin: "round" as const, strokeLinecap: "round" as const,
    };
  }
  rect(x: number, y: number, w: number, h: number, m: Material | null = "paper", r = 0, level: Level = 1) {
    if (w > 0 && h > 0) this.out.push(<rect key={this.out.length} x={x} y={y} width={w} height={h} rx={r} {...this.style(m, level)} />);
    return this;
  }
  circle(cx: number, cy: number, r: number, m: Material | null = "paper", level: Level = 1) {
    this.out.push(<circle key={this.out.length} cx={cx} cy={cy} r={r} {...this.style(m, level)} />);
    return this;
  }
  oval(cx: number, cy: number, rx: number, ry: number, m: Material | null = "paper", level: Level = 1, turn = 0) {
    this.out.push(<ellipse key={this.out.length} cx={cx} cy={cy} rx={rx} ry={ry} transform={turn ? `rotate(${turn} ${cx} ${cy})` : undefined} {...this.style(m, level)} />);
    return this;
  }
  path(d: string, m: Material | null = null, level: Level = 2) {
    this.out.push(<path key={this.out.length} d={d} {...this.style(m, level)} />);
    return this;
  }
  line(x1: number, y1: number, x2: number, y2: number, level: Level = 2) {
    return this.path(`M${x1} ${y1}L${x2} ${y2}`, null, level);
  }
  /** Something above the cut of the plan (1.20 m): dashed, never filled. */
  above(x: number, y: number, w: number, h: number) {
    this.out.push(<rect key={this.out.length} x={x} y={y} width={w} height={h} {...this.style(null, 2)} strokeDasharray="5 3" />);
    return this;
  }
  /** Fine wood grain along the longer side (colour look only: a technical plan stays clean). */
  grain(x: number, y: number, w: number, h: number) {
    if (!this.color) return this;
    const along = w >= h, n = Math.max(2, Math.round((along ? h : w) / 11));
    for (let i = 1; i < n; i++) {
      const t = ((along ? h : w) * i) / n;
      if (along) this.path(`M${x + 2} ${y + t}q${w / 4} ${i % 2 ? 1.6 : -1.6} ${w / 2} 0t${w / 2 - 4} 0`, null, 3);
      else this.path(`M${x + t} ${y + 2}q${i % 2 ? 1.6 : -1.6} ${h / 4} 0 ${h / 2}t0 ${h / 2 - 4}`, null, 3);
    }
    return this;
  }
}

/** Repeatable "random" numbers: the same plan always gets the same trees and leaves. */
export function seeded(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
