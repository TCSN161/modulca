/** Dimension lines, level marks and texts shared by the section, elevation, installations and foundation sheets. */
import type { LocalText } from "../../../rules/types";
import type { Lang } from "./wallTexts";

/** 2700 → "2 700". */
export const fmtMm = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Level in metres from the finished floor: "+2,700", "±0,000". */
export function level(m: number, lang: Lang): string {
  const s = Math.abs(m).toFixed(3);
  return `${Math.abs(m) < 0.0005 ? "±" : m > 0 ? "+" : "−"}${lang === "en" ? s : s.replace(".", ",")}`;
}

export function DimH({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g stroke="#000" strokeWidth="0.5">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      {[x1, x2].map((x) => <line key={x} x1={x - 3} y1={y + 3} x2={x + 3} y2={y - 3} />)}
      <text x={(x1 + x2) / 2} y={y - 4} fontSize="8" textAnchor="middle" fill="#000" stroke="none">{label}</text>
    </g>
  );
}

export function DimV({ y1, y2, x, label, side = "right" }: { y1: number; y2: number; x: number; label: string; side?: "left" | "right" }) {
  return (
    <g stroke="#000" strokeWidth="0.5">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      {[y1, y2].map((y) => <line key={y} x1={x - 3} y1={y + 3} x2={x + 3} y2={y - 3} />)}
      <text x={x + (side === "right" ? 6 : -6)} y={(y1 + y2) / 2 + 3} fontSize="8" textAnchor={side === "right" ? "start" : "end"} fill="#000" stroke="none">{label}</text>
    </g>
  );
}

export function LevelMark({ x, y, label, side }: { x: number; y: number; label: string; side: "left" | "right" }) {
  const d = side === "left" ? -1 : 1;
  return (
    <g>
      <polygon points={`${x},${y} ${x + 6 * d},${y - 4} ${x + 6 * d},${y + 4}`} fill="#000" />
      <text x={x + 9 * d} y={y + 3} fontSize="7" textAnchor={side === "left" ? "end" : "start"}>{label}</text>
    </g>
  );
}

/** Ground: heavy line with hatch strokes under it. */
export function Ground({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const n = Math.round((x2 - x1) / 18);
  return (
    <g stroke="#000">
      <line x1={x1} y1={y} x2={x2} y2={y} strokeWidth="1" />
      {Array.from({ length: n }, (_, i) => <line key={i} x1={x1 + 8 + i * 18} y1={y} x2={x1 + i * 18} y2={y + 8} strokeWidth="0.3" />)}
    </g>
  );
}

const T = (ro: string, en: string, nl: string): LocalText => ({ ro, en, nl });

export const SHEET_WORDS = {
  interior: T("INTERIOR", "INTERIOR SPACE", "BINNENRUIMTE"),
  covered: T("TERASĂ ACOPERITĂ", "COVERED TERRACE", "OVERDEKT TERRAS"),
  openTerrace: T("TERASĂ DESCHISĂ", "OPEN TERRACE", "OPEN TERRAS"),
  open: T("deschis", "open", "open"),
  roof: T("ACOPERIȘ, de jos în sus", "ROOF, from below upwards", "DAK, van onder naar boven"),
  wall: T("PERETE EXTERIOR, din interior spre exterior", "EXTERIOR WALL, from inside to outside", "BUITENWAND, van binnen naar buiten"),
  floor: T("PARDOSEALĂ, de sus în jos", "FLOOR, from above downwards", "VLOER, van boven naar onder"),
  finish: T("Finisaj", "Finish", "Afwerking"),
  terrain: T("teren", "ground", "maaiveld"),
  supports: T("Reazeme: vezi Detaliul de fundație", "Supports: see the Foundation detail", "Steunpunten: zie Funderingsdetail"),
  note: T("Orientativ. De confirmat de inginer și de arhitect.", "Orientative. To be confirmed by the engineer and the architect.", "Indicatief. Te bevestigen door de constructeur en de architect."),
  noWall: T("FĂRĂ PERETE", "NO WALL", "GEEN WAND"),
  sharedSide: T("PERETE SPRE MODULUL VECIN (fără fațadă)", "WALL TO THE NEXT MODULE (not a façade)", "WAND NAAR DE BUURMODULE (geen gevel)"),
  hatch: T("Trapă de servire, clapa se ridică", "Serving hatch, the flap lifts up", "Serveerluik, de klep gaat omhoog"),
  flapOut: T("trapă; clapa ridicată iese {mm}", "hatch; the raised flap stands out {mm}", "luik; de open klep steekt {mm} uit"),
  cladding: T("Lambriu exterior din lemn", "Timber cladding", "Houten gevelbekleding"),
  epdm: T("Acoperiș plat, membrană EPDM", "Flat roof, EPDM membrane", "Plat dak, EPDM-membraan"),
  floorEdge: T("Casetă de pardoseală din lemn", "Timber floor cassette", "Houten vloercassette"),
  neighbour: T("modul vecin", "next module", "buurmodule"),
  notes: T("NOTE", "NOTES", "OPMERKINGEN"),
} satisfies Record<string, LocalText>;
