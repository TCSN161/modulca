/**
 * Convert a React DOM-SVG tree (the app's existing drawings and the P2
 * sheets) into react-pdf vector primitives, so one drawing serves the
 * screen and the PDF. Function components are called directly: they must be
 * pure (no hooks) — true for technical/drawings/* and drawings/*.
 * Not supported (dropped): <pattern>, <marker>, <clipPath> refs, url() fills.
 */
import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Circle, Ellipse, G, Line, Path, Polygon, Polyline, Rect, Svg, Text, Tspan } from "@react-pdf/renderer";
import { TranslateScope, type Translate } from "../drawings/svgKit";
import { PDF_FONT } from "./theme";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComp = any;

const MAP: Record<string, AnyComp> = {
  g: G, path: Path, rect: Rect, line: Line, circle: Circle, ellipse: Ellipse,
  polygon: Polygon, polyline: Polyline, text: Text, tspan: Tspan,
};

const PASS = new Set([
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "d", "points",
  "transform", "fill", "stroke", "strokeWidth", "strokeDasharray", "strokeLinecap", "strokeLinejoin",
  "opacity", "fillOpacity", "strokeOpacity", "textAnchor", "fillRule",
]);

const NUMERIC = /^-?\d*\.?\d+$/;

export type { Translate };

interface Ctx { translate: Translate; keys: { n: number } }

function textOf(children: ReactNode): string {
  if (children == null || typeof children === "boolean") return "";
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (isValidElement(children)) return textOf((children.props as { children?: ReactNode }).children);
  return "";
}

function mapProps(type: string, props: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (!PASS.has(k) || v === undefined || v === null) continue;
    if (k === "fill" && typeof v === "string" && v.startsWith("url(")) { out.fill = "none"; continue; }
    out[k] = typeof v === "string" && NUMERIC.test(v) && k !== "d" && k !== "points" ? Number(v) : v;
  }
  // SVG default fill is black; react-pdf follows that, so keep it explicit.
  if (type === "text") {
    const size = Number(props.fontSize ?? 8);
    const bold = props.fontWeight === "bold" || Number(props.fontWeight) >= 600;
    out.style = { fontFamily: PDF_FONT, fontSize: size, fontWeight: bold ? 700 : 400 };
    if (out.fill === undefined) out.fill = "#000";
  }
  return out;
}

function convert(node: ReactNode, ctx: Ctx): ReactNode {
  if (node == null || typeof node === "boolean") return null;
  if (typeof node === "string" || typeof node === "number") return null; // loose text outside <text>
  if (Array.isArray(node)) return node.map((n) => convert(n, ctx));
  if (!isValidElement(node)) return null;
  const el = node as ReactElement<Record<string, unknown>>;
  const props = el.props;
  if (el.type === Fragment) return convert(props.children as ReactNode, ctx);
  if (el.type === TranslateScope) return convert(props.children as ReactNode, { ...ctx, translate: props.translate as Translate });
  if (typeof el.type === "function") return convert((el.type as (p: unknown) => ReactNode)(props), ctx);
  if (typeof el.type !== "string") return null;
  const Comp = MAP[el.type];
  if (!Comp) return el.type === "svg" ? convert(props.children as ReactNode, ctx) : null;
  const key = ctx.keys.n++;
  if (el.type === "text" || el.type === "tspan") {
    const str = ctx.translate(textOf(props.children as ReactNode).replace(/\s+/g, " ").trim());
    if (!str) return null;
    return <Comp key={key} {...mapProps(el.type, props)}>{str}</Comp>;
  }
  return <Comp key={key} {...mapProps(el.type, props)}>{convert(props.children as ReactNode, ctx)}</Comp>;
}

/** Children of a react-pdf <Svg> from a DOM-SVG element tree. */
export function svgChildren(tree: ReactNode, translate: Translate = (t) => t): ReactNode {
  return convert(tree, { translate, keys: { n: 0 } });
}

/** A whole react-pdf <Svg> (width/height in pt, viewBox in the tree's units). */
export function PdfSvg({ tree, width, height, viewBox, translate }: {
  tree: ReactNode; width: number; height: number; viewBox: string; translate?: Translate;
}) {
  return <Svg width={width} height={height} viewBox={viewBox}>{svgChildren(tree, translate)}</Svg>;
}
