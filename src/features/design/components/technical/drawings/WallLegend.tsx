/** Under the module plan (1.09): the layers of the wall drawn above, its timber and the finishes. */
import { wallCm } from "../../../specs/finishWall";
import { wallLayers } from "../../../specs/lining";
import { DEFAULT_TIER, type TierId } from "../../../specs/tierBuildUps";
import { decimal, shortName, WALL_TEXT, type Lang } from "./wallTexts";

export default function WallLegend({ x, y, lang, levelTier = DEFAULT_TIER, floor, wall, wallColor, timber, gapTo }: {
  x: number; y: number; lang: Lang; levelTier?: TierId; floor: string; wall: string; wallColor: string; timber?: boolean;
  /** Start of the right column when something stands out of the south wall (the shelf of a hatch). */
  gapTo?: number;
}) {
  const t = (k: keyof typeof WALL_TEXT) => WALL_TEXT[k][lang];
  const layers = [...wallLayers(DEFAULT_TIER, timber)].reverse();
  const row = 9.5;
  const x2 = gapTo ?? x + 375;
  const right = [t("structure"), t("post"), t("side"), t("upright"), t("note")];
  return (
    <g data-testid="wall-legend">
      <text x={x} y={y} fontSize="7" fontWeight="bold" fill="#000">{`${t("outsideIn")}, 25 cm`}</text>
      {layers.map((l, i) => (
        <g key={i} fill="#333">
          <text x={x + 34} y={y + (i + 1) * row} fontSize="6.5" textAnchor="end">{l.mm ? `${decimal(l.mm / 10, lang)} cm` : t("film")}</text>
          <text x={x + 42} y={y + (i + 1) * row} fontSize="6.5">{shortName(l.name[lang])}</text>
        </g>
      ))}
      {right.map((s, i) => <text key={i} x={x2} y={y + i * row} fontSize={i ? 6.5 : 7} fontWeight={i ? undefined : "bold"} fill="#333">{s}</text>)}
      {levelTier !== DEFAULT_TIER && (
        <text data-testid="level-wall" x={x2} y={y + 5 * row} fontSize="6.5" fontWeight="bold" fill="#333">{t("levelWall").replace("{cm}", decimal(wallCm(levelTier), lang))}</text>
      )}
      <text x={x2} y={y + 6 * row} fontSize="7" fontWeight="bold" fill="#000">{t("finishes")}</text>
      <text x={x2} y={y + 7 * row} fontSize="6.5" fill="#333">{`${t("floorFinish")}: ${floor}`}</text>
      <rect x={x2} y={y + 8 * row - 6} width={7} height={7} fill={wallColor} stroke="#000" strokeWidth="0.3" />
      <text x={x2 + 11} y={y + 8 * row} fontSize="6.5" fill="#333">{`${t("wallFinish")}: ${wall}`}</text>
    </g>
  );
}
