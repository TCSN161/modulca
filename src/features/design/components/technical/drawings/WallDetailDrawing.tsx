/**
 * Wall detail sheet (1.09, Costin 24 Dec 2026: "all the layers, each one named
 * and with its thickness"): the corner with its timber at 1:5, the layers
 * enlarged and numbered, the wall between two modules, and the list. Layers
 * come from specs/tierBuildUps.ts (R10) and the timber from the package
 * (permit-package/drawings/structure.tsx), so this sheet, the plans and the
 * A-08 details show the same wall. Orientative.
 */
import { SHEET_PX_PER_MM } from "../sheetScale";
import { SHARED_WALL_BANDS, type Band } from "@/features/permit-package/drawings/layers";
import { FILL } from "@/features/permit-package/drawings/layerKit";
import { bandDepths, FRAME_LEN_M, POST_M, TimberMark, WallLayers, wallTimbers, type At, type Timber } from "@/features/permit-package/drawings/structure";
import { DEFAULT_TIER, tierBuildUp, totalMm as layersTotalMm, type Layer, type LayerKind, type TierId } from "../../../specs/tierBuildUps";
import { wallLayers } from "../../../specs/lining";
import { decimal, shortName, WALL_TEXT, wrap, type Lang } from "./wallTexts";

/** The sheet is an A3 upright, 297 mm wide, on 800 px: px per paper mm. */
const DETAIL_PX_PER_MM = SHEET_PX_PER_MM;
const FIVE = 200; // paper mm per metre at 1:5
const OUT = "#1F6FB2", IN = "#C0392B"; // membranes: wind side, room side

interface Part { n: number; layer: Layer; d0: number; d1: number }

/** Layers from outside to inside, numbered, with their depth in metres (a film has none). */
export function wallParts(tier: TierId, timber = false): Part[] {
  let d = 0;
  return [...wallLayers(tier, timber)].reverse().map((layer, i) => {
    const d0 = d;
    d += (layer.mm ?? 0) / 1000;
    return { n: i + 1, layer, d0, d1: d };
  });
}

function toBands(parts: Part[]): Band[] {
  const frame = parts.findIndex((q) => q.layer.kind === "frame");
  return parts.map((q, i) => ({ q, i })).filter(({ q }) => q.d1 > q.d0).map(({ q, i }): Band => ({
    m: q.d1 - q.d0, kind: q.layer.kind, ro: q.layer.name.ro, zone: i < frame ? "exterior" : i === frame ? "cadru" : "interior",
  }));
}

const pts = (l: [number, number][]) => l.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");

function Tag({ id, x, y, tx, ty }: { id: string | number; x: number; y: number; tx: number; ty: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={tx} y2={ty} stroke="#000" strokeWidth="0.4" />
      <circle cx={x} cy={y} r="1.4" fill="#000" />
      <circle cx={tx} cy={ty} r="7" fill="#fff" stroke="#000" strokeWidth="0.7" />
      <text x={tx} y={ty + 2.6} fontSize="7.5" fontWeight="bold" textAnchor="middle">{id}</text>
    </g>
  );
}

function Dim({ a, b, at, label, vertical }: { a: number; b: number; at: number; label: string; vertical?: boolean }) {
  const p = (v: number, o = 0): [number, number] => (vertical ? [at + o, v] : [v, at + o]);
  const seg = (v: number, k: string) => {
    const [x, y] = p(v);
    return <line key={k} x1={x - 3} y1={y + 3} x2={x + 3} y2={y - 3} stroke="#000" strokeWidth="0.6" />;
  };
  const [x1, y1] = p(a), [x2, y2] = p(b);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth="0.4" />
      {seg(a, "a")}{seg(b, "b")}
      <text x={(x1 + x2) / 2 + (vertical ? 5 : 0)} y={(y1 + y2) / 2 + (vertical ? 3 : -4)} fontSize="8" textAnchor={vertical ? "start" : "middle"}>{label}</text>
    </g>
  );
}

/** Drawing in paper mm, on the sheet's px. */
const Paper = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${DETAIL_PX_PER_MM})`}>{children}</g>
);

const frameTimbers = (bands: Band[], from: number, max: number) => wallTimbers(bands, from, from + FRAME_LEN_M).filter((t) => t.s1 < max);

/** Films as coloured dashed lines: blue outside the frame, red on the room side. */
function Films({ parts, path }: { parts: Part[]; path: (d: number) => [number, number][] }) {
  const frame = parts.find((q) => q.layer.kind === "frame")!;
  return (
    <g>
      {parts.filter((q) => q.d1 === q.d0).map((q) => (
        <polyline key={q.n} points={pts(path(q.d0))} fill="none" stroke={q.n < frame.n ? OUT : IN} strokeWidth="0.5" strokeDasharray={q.n < frame.n ? "2.2 0.9" : "3.2 0.8 0.6 0.8"} />
      ))}
    </g>
  );
}

function Corner({ x, y, parts, lang }: { x: number; y: number; parts: Part[]; lang: Lang }) {
  const L = 0.56, k = FIVE, px = FIVE * DETAIL_PX_PER_MM;
  const bands = toBands(parts), total = parts[parts.length - 1].d1;
  const f0 = parts.find((q) => q.layer.kind === "frame")!.d0;
  const north: At = (s, d) => [s * k, d * k], west: At = (s, d) => [d * k, s * k];
  const timbers = frameTimbers(bands, f0 + POST_M, L);
  const post: Timber = { s0: f0, s1: f0 + POST_M, d0: f0, d1: f0 + POST_M, kind: "post" };
  const X = (m: number) => x + m * px, Y = (m: number) => y + m * px;
  const panels = timbers.filter((t) => t.kind === "panel");
  const outer = panels.find((t) => t.d1 <= f0 + 1e-6), inner = panels.find((t) => t.d0 >= f0 + POST_M - 1e-6);
  const mid = (t: Timber): [number, number] => [X((t.s0 + t.s1) / 2), Y((t.d0 + t.d1) / 2)];
  return (
    <g>
      <Paper x={x} y={y}>
        {[north, west].map((at, i) => <WallLayers key={i} at={at} from={0} to={L} bands={bands} start="mitre" end="open" />)}
        {[north, west].map((at, i) => <g key={i}>{timbers.map((t, j) => <TimberMark key={j} at={at} t={t} />)}</g>)}
        <TimberMark at={north} t={post} />
        <Films parts={parts} path={(d) => [north(L, d), north(d, d), west(L, d)]} />
      </Paper>
      <Dim a={X(0)} b={X(f0)} at={y - 12} label={decimal(Math.round(f0 * 1000) / 10, lang)} />
      <Dim a={X(f0)} b={X(f0 + POST_M)} at={y - 12} label="10" />
      <Dim a={X(f0 + POST_M)} b={X(f0 + POST_M + 0.05)} at={y - 12} label="5" />
      <Dim a={Y(0)} b={Y(total)} at={X(L) + 8} vertical label={decimal(Math.round(total * 1000) / 10, lang)} />
      <Tag id="A" x={X(f0 + 0.03)} y={Y(f0 + 0.07)} tx={X(total + 0.05)} ty={Y(total + 0.13)} />
      <Tag id="B" x={X(f0 + POST_M + 0.025)} y={Y(f0 + 0.07)} tx={X(total + 0.1)} ty={Y(total + 0.07)} />
      {outer && <Tag id="C" x={mid(outer)[0]} y={mid(outer)[1]} tx={X(0.38)} ty={y - 20} />}
      {inner && <Tag id="D" x={mid(inner)[0]} y={mid(inner)[1]} tx={X(0.45)} ty={Y(total + 0.07)} />}
      <text x={X(0.02)} y={Y(L) + 12} fontSize="7.5" fill="#555">{WALL_TEXT.outside[lang]}</text>
      <text x={X(0.44)} y={Y(0.48)} fontSize="7.5" fill="#555" textAnchor="middle">{WALL_TEXT.inside[lang]}</text>
    </g>
  );
}

/** The same wall across, as wide as the column allows, one number and one thickness per layer (mm). */
function Enlarged({ x, y, w, h, parts, lang }: { x: number; y: number; w: number; h: number; parts: Part[]; lang: Lang }) {
  const bands = toBands(parts), total = parts[parts.length - 1].d1;
  const px = w / 0.25 > w / total ? w / total : w / 0.25; // a thinner wall is drawn thinner
  const k = px / DETAIL_PX_PER_MM, L = h / px;
  const at: At = (s, d) => [d * k, s * k];
  const f0 = parts.find((q) => q.layer.kind === "frame")!.d0;
  const s0 = L - 0.065;
  const stud: Timber[] = [{ s0, s1: s0 + 0.05, d0: f0, d1: f0 + POST_M, kind: "frame" }];
  const xm = (q: Part) => x + ((q.d0 + q.d1) / 2) * px;
  const step = (total * px) / parts.length;
  return (
    <g>
      <Paper x={x} y={y}>
        <WallLayers at={at} from={0} to={L} bands={bands} start="open" end="open" />
        {stud.map((t, i) => <TimberMark key={i} at={at} t={t} />)}
        <Films parts={parts} path={(d) => [at(0, d), at(L, d)]} />
      </Paper>
      {parts.map((q, i) => (
        <g key={q.n}>
          <Tag id={q.n} x={xm(q)} y={y + 14 + (i % 2) * 12} tx={x + (i + 0.5) * step} ty={y - 18} />
          {q.d1 > q.d0 && (
            <g>
              <line x1={x + q.d0 * px} y1={y + h} x2={x + q.d0 * px} y2={y + h + 8} stroke="#000" strokeWidth="0.4" />
              <line x1={x + q.d1 * px} y1={y + h} x2={x + q.d1 * px} y2={y + h + 8} stroke="#000" strokeWidth="0.4" />
              <text x={xm(q)} y={y + h + 9} fontSize={q.d1 - q.d0 < 0.015 ? 5.5 : 7} textAnchor="middle">{decimal(q.layer.mm!, lang)}</text>
            </g>
          )}
        </g>
      ))}
      <Dim a={x} b={x + total * px} at={y + h + 24} label={`${layersTotalMm(parts.map((q) => q.layer))} mm`} />
      <text x={x} y={y + h + 37} fontSize="7.5" fill="#555">{WALL_TEXT.outside[lang]}</text>
      <text x={x + total * px} y={y + h + 37} fontSize="7.5" fill="#555" textAnchor="end">{WALL_TEXT.inside[lang]}</text>
    </g>
  );
}

/** One wall between two modules, the frame on the axis (5.33e). */
function Between({ x, y, w, lang }: { x: number; y: number; w: number; lang: Lang }) {
  const px = FIVE * DETAIL_PX_PER_MM, L = w / px;
  const at: At = (s, d) => [s * FIVE, d * FIVE];
  const [f0, f1] = bandDepths(SHARED_WALL_BANDS)[SHARED_WALL_BANDS.findIndex((b) => b.kind === "frame")];
  const depth = f1 + f0;
  const timbers = frameTimbers(SHARED_WALL_BANDS, 0.12, L);
  return (
    <g>
      <Paper x={x} y={y}>
        <WallLayers at={at} from={0} to={L} bands={SHARED_WALL_BANDS} start="open" end="open" />
        {timbers.map((t, i) => <TimberMark key={i} at={at} t={t} />)}
        <TimberMark at={at} t={{ s0: 0.02, s1: 0.12, d0: f0, d1: f1, kind: "post" }} />
      </Paper>
      <Dim a={y} b={y + f0 * px} at={x + w + 6} vertical label={decimal(7.5, lang)} />
      <Dim a={y + f0 * px} b={y + f1 * px} at={x + w + 6} vertical label="10" />
      <Dim a={y + f1 * px} b={y + depth * px} at={x + w + 6} vertical label={decimal(7.5, lang)} />
      <text x={x + w / 2} y={y - 5} fontSize="7.5" textAnchor="middle" fill="#555">{`${WALL_TEXT.room[lang]} 1`}</text>
      <text x={x + w / 2} y={y + depth * px + 11} fontSize="7.5" textAnchor="middle" fill="#555">{`${WALL_TEXT.room[lang]} 2`}</text>
    </g>
  );
}

const swatch = (kind: LayerKind, blue: boolean) => (kind === "membrane" ? (blue ? OUT : IN) : FILL[kind]);

function LayerList({ x, y, w, parts, lang }: { x: number; y: number; w: number; parts: Part[]; lang: Lang }) {
  const t = (k: keyof typeof WALL_TEXT) => WALL_TEXT[k][lang];
  const frame = parts.find((q) => q.layer.kind === "frame")!.n, row = 17;
  const bands = toBands(parts), panels = frameTimbers(bands, 0, 1).filter((q) => q.kind === "panel");
  const f0 = parts[frame - 1].d0;
  const timber: [string, string][] = [["A", t("post")], ["B", t("side")],
    ...(panels.some((q) => q.d0 < f0) ? [["C", t("upright")] as [string, string]] : []),
    ...(panels.some((q) => q.d0 > f0) ? [["D", t("inner")] as [string, string]] : [])];
  const yTotal = y + (parts.length + 1) * row, yT = yTotal + 26;
  return (
    <g data-testid="layer-list">
      <text x={x} y={y} fontSize="7.5" fontWeight="bold">{t("layer")}</text>
      <text x={x + w} y={y} fontSize="7.5" fontWeight="bold" textAnchor="end">{t("thickness")}</text>
      <line x1={x} y1={y + 5} x2={x + w} y2={y + 5} stroke="#000" strokeWidth="0.8" />
      {parts.map((q, i) => {
        const yy = y + (i + 1) * row;
        const film = q.layer.kind === "membrane";
        return (
          <g key={q.n}>
            <text x={x + 5} y={yy} fontSize="8" fontWeight="bold" textAnchor="middle">{q.n}</text>
            <rect x={x + 16} y={film ? yy - 4 : yy - 8} width={16} height={film ? 2 : 10} fill={swatch(q.layer.kind, q.n < frame)} stroke={film ? "none" : "#000"} strokeWidth="0.4" />
            <text x={x + 40} y={yy} fontSize="7">{shortName(q.layer.name[lang])}</text>
            <text x={x + w} y={yy} fontSize="8" fontWeight="bold" textAnchor="end">{q.layer.mm === null ? t("tbd") : q.layer.mm ? `${decimal(q.layer.mm, lang)} mm` : t("film")}</text>
            <line x1={x} y1={yy + 4.5} x2={x + w} y2={yy + 4.5} stroke="#999" strokeWidth="0.3" />
          </g>
        );
      })}
      <text x={x + 40} y={yTotal} fontSize="8" fontWeight="bold">{t("total")}</text>
      <text x={x + w} y={yTotal} fontSize="8" fontWeight="bold" textAnchor="end">{`≈ ${layersTotalMm(parts.map((q) => q.layer))} mm`}</text>
      <text x={x} y={yT} fontSize="7.5" fontWeight="bold">{t("structure")}</text>
      {timber.map(([id, s], i) => (
        <g key={id}>
          <text x={x + 5} y={yT + (i + 1) * 13} fontSize="8" fontWeight="bold" textAnchor="middle">{id}</text>
          <text x={x + 16} y={yT + (i + 1) * 13} fontSize="7">{s}</text>
        </g>
      ))}
    </g>
  );
}

export default function WallDetailDrawing({ tier = DEFAULT_TIER, lang = "en", timber }: { tier?: TierId; lang?: Lang; /** The room is lined with timber. */ timber?: boolean }) {
  const t = (k: keyof typeof WALL_TEXT) => WALL_TEXT[k][lang];
  const spec = tierBuildUp(tier), parts = wallParts(tier, timber);
  const x2 = 440, w2 = 320;
  const head = (x: number, y: number, s: string) => <text x={x} y={y} fontSize="9" fontWeight="bold">{s}</text>;
  const shared = spec.wall.length > 0 && (tier === "T2" || tier === "T3"); // the 25 cm shared wall belongs to the heated MVP walls
  const notes = [
    ...(shared ? wrap(t("one"), 68) : []),
    `${t("u")}: ≈ ${decimal(spec.u.wall, lang)} W/(m²K), ${t("uNote")}`,
    t("note"),
  ];
  const yN = shared ? 668 : 470;
  return (
    <g>
      {wrap(`${spec.id}. ${spec.use[lang].replace(/\s*\(MVP\)/, "")}`, 110).map((l, i) => <text key={i} x={40} y={76 + i * 10} fontSize="8" fill="#333">{l}</text>)}
      {head(40, 104, t("corner"))}
      <Corner x={60} y={146} parts={parts} lang={lang} />
      {head(x2, 104, t("enlarged"))}
      <Enlarged x={x2} y={146} w={w2} h={215} parts={parts} lang={lang} />
      <LayerList x={40} y={500} w={360} parts={parts} lang={lang} />
      {shared && head(x2, 478, t("between"))}
      {shared && <Between x={x2} y={502} w={280} lang={lang} />}
      {notes.map((l, i) => <text key={i} x={x2} y={yN + i * 11} fontSize="7" fill="#333">{l}</text>)}
    </g>
  );
}
