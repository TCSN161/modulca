/**
 * Lower half of the foundation sheet (28 Dec 2026): how the timber floor
 * cassette sits on its supports, at 1:20, the count of supports and the notes.
 * No sizes or loads for the supports: those come from the engineer and the
 * soil study. Heights: annex/moduleHeight.ts; layers: specs/tierBuildUps.ts.
 */
import type { LocalText } from "../../../rules/types";
import { FLOOR_CASSETTE_M, heightSpec, isSunk, type HeightVariant } from "../../../annex/moduleHeight";
import { tierBuildUp } from "../../../specs/tierBuildUps";
import { SHEET_PX_PER_MM } from "../sheetScale";
import { fmtMm, Ground, SHEET_WORDS } from "./sheetParts";
import { shortName, wrap, type Lang } from "./wallTexts";

const T = (ro: string, en: string, nl: string): LocalText => ({ ro, en, nl });

export const FOUNDATION_TEXT = {
  pile: T("Pilot înșurubat", "Screw pile", "Schroefpaal"),
  rest: T("Reazem reglabil", "Adjustable support", "Verstelbaar steunpunt"),
  detail: T("DETALIU REAZEM (1:20)", "SUPPORT DETAIL (1:20)", "DETAIL STEUNPUNT (1:20)"),
  cassette: T("Casetă de pardoseală din lemn C24", "Timber floor cassette, C24", "Houten vloercassette, C24"),
  bracket: T("Prindere metalică zincată", "Galvanised steel fixing", "Verzinkte stalen bevestiging"),
  gap: T("Spațiu ventilat sub modul", "Ventilated gap under the module", "Geventileerde ruimte onder de module"),
  stone: T("Pat de piatră spartă drenat, fără beton", "Drained crushed-stone bed, no concrete", "Gedraineerd steenslagbed, zonder beton"),
  depth: T("adâncime: după studiul geotehnic", "depth: from the soil study", "diepte: volgens grondonderzoek"),
  table: T("REAZEME", "SUPPORTS", "STEUNPUNTEN"),
  place: T("POZIȚIE", "POSITION", "POSITIE"),
  count: T("BUCĂȚI", "QTY", "AANTAL"),
  size: T("DIMENSIUNI", "SIZE", "AFMETINGEN"),
  edge: T("Margine și colțuri", "Edge and corners", "Randen en hoeken"),
  centre: T("Mijlocul modulului", "Middle of the module", "Midden van de module"),
  engineer: T("stabilește inginerul", "set by the engineer", "bepaalt de constructeur"),
  total: T("Total", "Total", "Totaal"),
  noteChoice: T(
    "1. Exemplu cu piloți înșurubați. Se pot folosi și tălpi izolate sau radier.",
    "1. Example with screw piles. Pads or a slab are also possible.",
    "1. Voorbeeld met schroefpalen. Poeren of een plaat kan ook."),
  noteSunk: T(
    "1. Modul jos îngropat: reazeme reglabile pe piatră spartă drenată, fără beton.",
    "1. Low sunk module: adjustable supports on drained crushed stone, no concrete.",
    "1. Lage verzonken module: verstelbare steunen op gedraineerd steenslag, zonder beton."),
  noteEngineer: T(
    "2. Numărul, pozițiile și dimensiunile le stabilește inginerul, după studiul geotehnic.",
    "2. The number, positions and sizes are set by the engineer, from the soil study.",
    "2. Aantal, posities en afmetingen bepaalt de constructeur, na grondonderzoek."),
  noteSteel: T(
    "3. Piesele metalice sunt protejate împotriva coroziunii.",
    "3. Steel parts are protected against corrosion.",
    "3. Stalen delen zijn beschermd tegen corrosie."),
} satisfies Record<string, LocalText>;

const WOOD = "#D9A866";

/** px per mm at 1:20. */
const K = SHEET_PX_PER_MM / 20;

function Label({ x, y, tx, ty, text }: { x: number; y: number; tx: number; ty: number; text: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="1.3" fill="#333" />
      <line x1={x} y1={y} x2={tx} y2={ty} stroke="#555" strokeWidth="0.4" />
      {wrap(text, 26).map((l, i) => <text key={i} x={tx + 3} y={ty + 2 + i * 8} fontSize="6.5" fill="#333">{l}</text>)}
    </g>
  );
}

function SupportDetail({ x, y, height, lang }: { x: number; y: number; height?: HeightVariant; lang: Lang }) {
  const t = (k: keyof typeof FOUNDATION_TEXT) => FOUNDATION_TEXT[k][lang];
  const W = 290, H = 250, sunk = isSunk(height), h = heightSpec(height);
  const ground = y + (sunk ? 78 : 100), Y = (m: number) => ground - m * 1000 * K;
  const x0 = x + 34, w = 130, cx = x0 + w / 2;
  const [deck, joist, board] = tierBuildUp("T3").floor;
  const top = Y(h.floorTopM), under = Y(h.baseM);
  const finish = FLOOR_CASSETTE_M * 1000 - (deck.mm! + joist.mm! + board.mm!);
  const y1 = top + finish * K, y2 = y1 + deck.mm! * K, y3 = y2 + joist.mm! * K;
  const tx = x0 + w + 14;
  return (
    <g data-testid="support-detail">
      <rect x={x} y={y} width={W} height={H} fill="#fff" stroke="#000" strokeWidth="0.6" />
      <text x={x + 8} y={y + 14} fontSize="8" fontWeight="bold">{t("detail")}</text>
      <Ground x1={x + 12} x2={sunk ? x0 - 8 : x0 + w + 8} y={ground} />
      {sunk && <rect x={x0 - 8} y={ground} width={w + 16} height={under - ground + 46} fill="#fff" stroke="#000" strokeWidth="0.6" />}

      {/* cassette: boards, joists with wool, windtight board */}
      <g stroke="#000" strokeWidth="0.6">
        <rect x={x0} y={top} width={w} height={y1 - top} fill="#B88A5A" />
        <rect x={x0} y={y1} width={w} height={y2 - y1} fill="#C4BBA8" />
        <rect x={x0} y={y2} width={w} height={y3 - y2} fill="#FFF7E6" />
        {[x0, cx - 40 * K, x0 + w - 80 * K].map((jx) => <rect key={jx} x={jx} y={y2} width={80 * K} height={y3 - y2} fill={WOOD} />)}
        <rect x={x0} y={y3} width={w} height={under - y3} fill="#D8C39A" />
      </g>

      {sunk ? (
        <g>
          <rect x={cx - 14} y={under} width={28} height={6} fill="#999" stroke="#000" strokeWidth="0.6" />
          <rect x={cx - 3} y={under + 6} width={6} height={8} fill="#999" stroke="#000" strokeWidth="0.6" />
          <rect x={cx - 18} y={under + 14} width={36} height={4} fill="#999" stroke="#000" strokeWidth="0.6" />
          {Array.from({ length: 36 }, (_, i) => (
            <circle key={i} cx={x0 - 2 + (i % 12) * 11.6} cy={under + 24 + Math.floor(i / 12) * 8} r="3" fill="#ddd" stroke="#666" strokeWidth="0.4" />
          ))}
          <Label x={cx + 18} y={under + 16} tx={tx} ty={under + 14} text={t("rest")} />
          <Label x={x0 + w - 4} y={under + 32} tx={tx} ty={under + 44} text={t("stone")} />
        </g>
      ) : (
        <g>
          <rect x={cx - 16} y={under} width={32} height={5} fill="#999" stroke="#000" strokeWidth="0.6" />
          <rect x={cx - 6} y={under + 5} width={12} height={y + H - 26 - under - 5} fill="#bbb" stroke="#000" strokeWidth="0.6" />
          <ellipse cx={cx} cy={ground + 74} rx={18} ry={3.5} fill="#888" stroke="#000" strokeWidth="0.6" />
          {/* the shaft goes on: break line */}
          <polyline points={`${cx - 12},${y + H - 26} ${cx - 4},${y + H - 30} ${cx + 4},${y + H - 22} ${cx + 12},${y + H - 26}`} fill="none" stroke="#000" strokeWidth="0.8" />
          <text x={cx} y={y + H - 10} fontSize="6.5" textAnchor="middle" fill="#333">{t("depth")}</text>
          <Label x={cx + 16} y={under + 2} tx={tx} ty={under + 2} text={t("bracket")} />
          <Label x={x0 + w - 6} y={(under + ground) / 2 + 3} tx={tx} ty={ground + 14} text={t("gap")} />
          <Label x={cx + 6} y={ground + 52} tx={tx} ty={ground + 52} text={t("pile")} />
        </g>
      )}
      <Label x={x0 + w - 4} y={(y2 + y3) / 2} tx={tx} ty={(y2 + y3) / 2 - 8} text={t("cassette")} />

      {/* sizes on the left */}
      <g stroke="#000" strokeWidth="0.4">
        {[top, under, ...(sunk ? [] : [ground])].map((yy) => <line key={yy} x1={x0 - 12} y1={yy} x2={x0 - 3} y2={yy} />)}
        <line x1={x0 - 8} y1={top} x2={x0 - 8} y2={sunk ? under : ground} />
      </g>
      <text x={x0 - 13} y={(sunk ? (ground + under) / 2 + 4 : (top + under) / 2) + 3} fontSize="7" textAnchor="end">{fmtMm(FLOOR_CASSETTE_M * 1000)}</text>
      {!sunk && <text x={x0 - 13} y={(under + ground) / 2 + 3} fontSize="7" textAnchor="end">{fmtMm(h.baseM * 1000)}</text>}
    </g>
  );
}

export default function FoundationInset({ edge, centre, height, lang }: { edge: number; centre: number; height?: HeightVariant; lang: Lang }) {
  const t = (k: keyof typeof FOUNDATION_TEXT) => FOUNDATION_TEXT[k][lang];
  const x = 40, y = 505, col = [120, 80, 180], row = 18;
  const starts = [x, x + col[0], x + col[0] + col[1]];
  const rows = [[t("place"), t("count"), t("size")], [t("edge"), String(edge), t("engineer")], [t("centre"), String(centre), t("engineer")], [t("total"), String(edge + centre), ""]];
  const layers = tierBuildUp("T3").floor.map((l) => shortName(l.name[lang])).join("; ");
  const notes = [t(isSunk(height) ? "noteSunk" : "noteChoice"), t("noteEngineer"), t("noteSteel")];
  return (
    <g>
      <text x={x} y={y - 8} fontSize="9" fontWeight="bold">{`${t("table")}: ${t(isSunk(height) ? "rest" : "pile").toLowerCase()}`}</text>
      <rect x={x} y={y} width={380} height={row} fill="#EFEBE3" />
      <rect x={x} y={y} width={380} height={row * rows.length} fill="none" stroke="#000" strokeWidth="0.7" />
      {rows.map((r, i) => (
        <g key={i}>
          {i > 0 && <line x1={x} y1={y + i * row} x2={x + 380} y2={y + i * row} stroke="#000" strokeWidth="0.3" />}
          {r.map((s, j) => <text key={j} x={starts[j] + 6} y={y + i * row + 12} fontSize="7" fontWeight={i === 0 || i === 3 ? "bold" : undefined}>{s}</text>)}
        </g>
      ))}
      {[starts[1], starts[2]].map((c) => <line key={c} x1={c} y1={y} x2={c} y2={y + row * rows.length} stroke="#000" strokeWidth="0.3" />)}
      {wrap(`${SHEET_WORDS.floor[lang]}: ${layers}.`, 88).map((l, i) => <text key={i} x={x} y={y + 92 + i * 10} fontSize="6.5" fill="#333">{l}</text>)}
      <text x={x} y={y + 142} fontSize="7" fontWeight="bold">{SHEET_WORDS.notes[lang]}</text>
      {[...notes, `4. ${SHEET_WORDS.note[lang]}`].map((l, i) => <text key={i} x={x} y={y + 154 + i * 11} fontSize="6.5" fill="#333">{l}</text>)}
      <SupportDetail x={470} y={497} height={height} lang={lang} />
    </g>
  );
}
