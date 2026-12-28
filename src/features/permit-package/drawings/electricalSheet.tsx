/**
 * 5.30 — IE-01 SCHEMĂ ELECTRICĂ MONOFILARĂ + amplasarea aparatelor pe plan.
 * Left: the single-line scheme (house panel RCBO → feeder 3×2,5 → TE-A with
 * isolator, C1 lighting 3×1,5, C2 sockets 3×2,5, PE bar → house earthing).
 * Right: the module outline with sockets, switch (next to the door, lock side,
 * from the 5.29 door data), lights, the IP44 exterior light and TE-A.
 * One data source: electrical.ts (also the materials list). DOM SVG, A3 mm.
 */
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { MODULE_EXT_M } from "../projectData";
import { roNum } from "../conformity";
import { ELEC, electricalLayout, electricalQuantities, type ElecPoint } from "../electrical";
import { footprintM, gridBox, moduleXY, paper, WALL_M } from "./geometry";
import { planSides } from "./sharedPlan";
import { ABOVE_DASH, moduleOpenings } from "./planFloor";
import { Caption, FS, LW } from "./svgKit";

const SIDES: WallSide[] = ["north", "south", "east", "west"];
const STEP: Record<WallSide, [number, number]> = { north: [-1, 0], south: [1, 0], east: [0, 1], west: [0, -1] };

// ── symbols (paper mm) ────────────────────────────────────────────────────

/** Earthed socket: half circle open towards the wall + earth bar. */
function Socket({ x, y, side }: { x: number; y: number; side?: WallSide }) {
  const rot = { north: 180, south: 0, west: 90, east: -90 }[side ?? "south"];
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={`M ${x - 1.8} ${y} A 1.8 1.8 0 0 1 ${x + 1.8} ${y}`} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <line x1={x - 1.8} y1={y} x2={x + 1.8} y2={y} stroke="#000" strokeWidth={LW.mid} />
      <line x1={x - 1.8} y1={y - 2.3} x2={x + 1.8} y2={y - 2.3} stroke="#000" strokeWidth={LW.mid} />
    </g>
  );
}

/** Double switch: circle with two levers. */
function Switch({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={1.1} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <line x1={x + 0.8} y1={y - 0.8} x2={x + 3} y2={y - 3} stroke="#000" strokeWidth={LW.mid} />
      <line x1={x + 3} y1={y - 3} x2={x + 3.8} y2={y - 2.2} stroke="#000" strokeWidth={LW.mid} />
      <line x1={x + 2.2} y1={y - 2.2} x2={x + 3} y2={y - 1.4} stroke="#000" strokeWidth={LW.mid} />
    </g>
  );
}

/** Light point: circle with a cross. */
function Light({ x, y, r = 2 }: { x: number; y: number; r?: number }) {
  const d = r * 0.707;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <line x1={x - d} y1={y - d} x2={x + d} y2={y + d} stroke="#000" strokeWidth={LW.mid} />
      <line x1={x - d} y1={y + d} x2={x + d} y2={y - d} stroke="#000" strokeWidth={LW.mid} />
    </g>
  );
}

function Panel({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 2.5} y={y - 1.5} width={5} height={3} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <polygon points={`${x - 2.5},${y + 1.5} ${x + 2.5},${y - 1.5} ${x + 2.5},${y + 1.5}`} fill="#000" />
    </g>
  );
}

/** Conductor count marks on a horizontal line ("///" + number). */
function Wires({ x, y, n = 3 }: { x: number; y: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={x - 1 + i * 1.1} y1={y + 1.2} x2={x + 0.2 + i * 1.1} y2={y - 1.2} stroke="#000" strokeWidth={LW.mid} />
      ))}
    </g>
  );
}

/** Protective device on a horizontal line: box with the rating. */
function Device({ x, y, label, sub, w = 18 }: { x: number; y: number; label: string; sub?: string; w?: number }) {
  return (
    <g>
      <rect x={x} y={y - 3} width={w} height={6} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <text x={x + w / 2} y={y + 0.8} fontSize={FS.small} textAnchor="middle" fontWeight="bold">{label}</text>
      {sub && <text x={x + w / 2} y={y + 6} fontSize={FS.small} textAnchor="middle">{sub}</text>}
    </g>
  );
}

const hline = (x1: number, x2: number, y: number, w = LW.cut) => <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth={w} />;

// ── the scheme ────────────────────────────────────────────────────────────

function SingleLine({ x, y, q }: { x: number; y: number; q: ReturnType<typeof electricalQuantities> }) {
  const busX = x + 98;
  const c1 = y + 30, c2 = y + 62;
  return (
    <g>
      {/* House panel (existing). */}
      <rect x={x} y={y - 8} width={38} height={26} fill="#F4F4F4" stroke="#000" strokeWidth={LW.mid} strokeDasharray="2 1" />
      <text x={x + 1.5} y={y - 4.5} fontSize={FS.small} fontWeight="bold">TG — tablou locuință</text>
      <text x={x + 1.5} y={y - 1.7} fontSize={FS.small}>(existent)</text>
      {hline(x + 2, x + 9, y + 8)}
      <Device x={x + 9} y={y + 8} label="RCBO C16" sub="30 mA, tip A" w={20} />
      {hline(x + 29, busX - 14, y + 8)}
      <Wires x={x + 47} y={y + 8} />
      <text x={x + 40} y={y + 4.5} fontSize={FS.small}>{`3×2,5 mm² Cu, L ≈ ${q.feederM} m`}</text>
      <text x={x + 40} y={y + 12.8} fontSize={FS.small}>în tub de protecție</text>
      {/* TE-A in the annex. */}
      <rect x={busX - 14} y={y - 10} width={46} height={c2 - y + 32} fill="none" stroke="#000" strokeWidth={LW.mid} strokeDasharray="5 1.5" />
      <text x={busX - 12} y={y - 6.5} fontSize={FS.normal} fontWeight="bold">TE-A — tablou anexă</text>
      <Device x={busX - 12} y={y + 8} label="Q 2P 25 A" sub="separator" w={14} />
      {hline(busX + 2, busX + 4, y + 8)}
      <line x1={busX + 4} y1={y + 2} x2={busX + 4} y2={c2} stroke="#000" strokeWidth={LW.heavy} />
      {/* C1 lighting. */}
      {hline(busX + 4, busX + 10, c1)}
      <Device x={busX + 10} y={c1} label="C1 · C10" sub="iluminat" w={16} />
      {hline(busX + 26, busX + 92, c1)}
      <Wires x={busX + 39} y={c1} />
      <text x={busX + 35} y={c1 - 2.6} fontSize={FS.small}>3×1,5 mm²</text>
      <Switch x={busX + 50} y={c1} />
      <text x={busX + 47} y={c1 + 5.5} fontSize={FS.small}>{`S ×${q.switches}`}</text>
      <Light x={busX + 62} y={c1} />
      <text x={busX + 57} y={c1 + 5.5} fontSize={FS.small}>{`LED int. ×${q.interiorLights}`}</text>
      {q.exteriorLights > 0 && (
        <g>
          <Light x={busX + 80} y={c1} />
          <text x={busX + 74} y={c1 + 5.5} fontSize={FS.small}>{`LED ext. IP44 ×${q.exteriorLights}`}</text>
        </g>
      )}
      {/* C2 sockets. */}
      {hline(busX + 4, busX + 10, c2)}
      <Device x={busX + 10} y={c2} label="C2 · C16" sub="prize" w={16} />
      {hline(busX + 26, busX + 92, c2)}
      <Wires x={busX + 39} y={c2} />
      <text x={busX + 35} y={c2 - 2.6} fontSize={FS.small}>3×2,5 mm²</text>
      {[0, 1, 2].map((i) => <Socket key={i} x={busX + 52 + i * 13} y={c2 - 0.01} side="south" />)}
      <text x={busX + 50} y={c2 + 5.5} fontSize={FS.small}>{`prize cu împământare 16 A ×${q.sockets}`}</text>
      {/* PE bar → earthing. */}
      <rect x={busX - 12} y={c2 + 10} width={30} height={3} fill="#2E7D32" stroke="#000" strokeWidth={LW.thin} />
      <text x={busX - 11} y={c2 + 16.5} fontSize={FS.small}>bară PE (protecție)</text>
      <line x1={busX - 12} y1={c2 + 11.5} x2={x + 19} y2={c2 + 11.5} stroke="#2E7D32" strokeWidth={LW.cut} strokeDasharray="3 1" />
      <line x1={x + 19} y1={c2 + 11.5} x2={x + 19} y2={y + 18} stroke="#2E7D32" strokeWidth={LW.cut} strokeDasharray="3 1" />
      <text x={x + 21} y={c2 + 9.5} fontSize={FS.small}>PE din cablul de alimentare → priza de pământ a locuinței</text>
      {/* Earth symbol under the house panel. */}
      <line x1={x + 19} y1={c2 + 11.5} x2={x + 19} y2={c2 + 18} stroke="#2E7D32" strokeWidth={LW.cut} />
      {[0, 1, 2].map((i) => <line key={i} x1={x + 19 - 3 + i} y1={c2 + 18 + i * 1.1} x2={x + 19 + 3 - i} y2={c2 + 18 + i * 1.1} stroke="#000" strokeWidth={LW.mid} />)}
      <text x={x + 24} y={c2 + 21} fontSize={FS.small}>priză de pământ (măsurată de electrician)</text>
    </g>
  );
}

// ── placement plan ────────────────────────────────────────────────────────

function PlacementPlan({ modules, ox, oy, denom, points }: { modules: ModuleConfig[]; ox: number; oy: number; denom: number; points: ElecPoint[] }) {
  const p = (m: number) => paper(m, denom);
  const b = gridBox(modules);
  const at = new Set(modules.map((m) => `${m.row},${m.col}`));
  const sides = planSides(modules);
  const t = p(WALL_M), P = p(MODULE_EXT_M);
  const panel = points.find((q) => q.kind === "panel");
  const X = (q: ElecPoint) => ox + p(q.x), Y = (q: ElecPoint) => oy + p(q.y);
  return (
    <g>
      {modules.map((m) => {
        const o = moduleXY(m, b);
        const mx = ox + p(o.x), my = oy + p(o.y);
        const ext = (s: WallSide) => !at.has(`${m.row + STEP[s][0]},${m.col + STEP[s][1]}`);
        // 5.33e: a shared wall once, on its owner (sharedPlan.ts).
        const own = sides.get(`${m.row},${m.col}`)!.shared;
        return (
          <g key={`${m.row},${m.col}`}>
            {SIDES.filter((s) => ext(s) || own.includes(s)).map((s) => {
              const r = s === "north" ? [mx, my, P, t] : s === "south" ? [mx, my + P - t, P, t] : s === "west" ? [mx, my, t, P] : [mx + P - t, my, t, P];
              return <rect key={s} x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill="#DDD" stroke="#000" strokeWidth={LW.mid} />;
            })}
            {moduleOpenings(m).filter((o) => ext(o.side)).map((o, i) => {
              const r = o.side === "north" ? [mx + p(o.a), my, p(o.w), t] : o.side === "south" ? [mx + p(o.a), my + P - t, p(o.w), t]
                : o.side === "west" ? [mx, my + p(o.a), t, p(o.w)] : [mx + P - t, my + p(o.a), t, p(o.w)];
              return (
                <g key={i}>
                  <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill={o.high ? "#DDD" : "#fff"} stroke="#000" strokeWidth={LW.thin} strokeDasharray={o.high ? ABOVE_DASH : undefined} />
                  {o.kind === "window" && (o.side === "north" || o.side === "south"
                    ? <line x1={r[0]} y1={r[1] + r[3] / 2} x2={r[0] + r[2]} y2={r[1] + r[3] / 2} stroke="#000" strokeWidth={LW.thin} />
                    : <line x1={r[0] + r[2] / 2} y1={r[1]} x2={r[0] + r[2] / 2} y2={r[1] + r[3]} stroke="#000" strokeWidth={LW.thin} />)}
                  {o.kind === "door" && <text x={r[0] + r[2] / 2} y={o.side === "south" ? r[1] + r[3] + 3.5 : r[1] - 1.5} fontSize={FS.small} textAnchor="middle">ușă</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* Orientative cable routes from TE-A. */}
      {panel && points.filter((q) => q.kind !== "panel").map((q, i) => (
        <polyline key={i} points={`${X(panel)},${Y(panel)} ${X(q)},${Y(panel)} ${X(q)},${Y(q)}`} fill="none" stroke={q.circuit === "C2" ? "#1565C0" : "#C62828"}
          strokeWidth={LW.thin} strokeDasharray={q.circuit === "C2" ? "2 1" : "0.8 0.8"} />
      ))}
      {points.map((q, i) => {
        const x = X(q), y = Y(q);
        if (q.kind === "socket") return <Socket key={i} x={x} y={y} side={q.side} />;
        if (q.kind === "switch") return <Switch key={i} x={x} y={y} />;
        if (q.kind === "light") return <Light key={i} x={x} y={y} r={2.4} />;
        if (q.kind === "light-ext") return <g key={i}><Light x={x} y={y} r={1.8} /><text x={x + 2.6} y={y + 3.6} fontSize={FS.small}>IP44</text></g>;
        return <g key={i}><Panel x={x} y={y} /><text x={x + 3} y={y - 2} fontSize={FS.small} fontWeight="bold">TE-A</text></g>;
      })}
    </g>
  );
}

export function ElectricalSheet({ modules, denom, feederM }: { modules: ModuleConfig[]; denom: number; feederM: number }) {
  const { points } = electricalLayout(modules);
  const q = electricalQuantities(modules, feederM);
  const f = footprintM(modules);
  const W = paper(f.w, denom), H = paper(f.d, denom);
  const ox = 315 - W / 2, oy = 100 - H / 2;
  const notes = [
    "Note",
    "1. Execuția, verificarea și punerea în funcțiune se fac numai de un electrician autorizat ANRE, care emite",
    "   buletinul de verificare (continuitate PE, rezistența de izolație, rezistența prizei de pământ, declanșarea",
    "   protecției diferențiale). Buletinul se păstrează în cartea tehnică (cap. B).",
    "2. Schemă de principiu (ciornă), după normativul I7/2011; secțiunile, protecțiile și traseul se confirmă de",
    "   electrician după lungimea reală și tabloul existent al locuinței.",
    `3. Circuit separat din tabloul locuinței: ${ELEC.houseBreakerRo}.`,
    "4. Cablul de alimentare: în tub de protecție, îngropat (cu bandă avertizoare) sau aparent, protejat mecanic;",
    "   trecerea prin peretele anexei cu presetupă etanșă.",
    "5. Împământare: conductorul PE din cablu, legat la bara PE din TE-A și la priza de pământ a locuinței; dacă",
    "   măsurătoarea o cere, electricianul adaugă o priză de pământ locală legată la bara PE.",
    `6. Înălțimi de montaj (de la pardoseala finită): prize ${roNum(ELEC.socketHeightM)} m, întrerupător ${roNum(ELEC.switchHeightM)} m lângă ușă`,
    `   (partea clanței), TE-A ${roNum(ELEC.panelHeightM)} m, aplică exterioară IP44 ≈ ${roNum(ELEC.extLightHeightM)} m deasupra ușii.`,
    "7. Cantitățile sunt în lista de materiale (grupa Instalație electrică).",
  ];
  return (
    <g>
      <text x={30} y={26} fontSize={FS.title} fontWeight="bold">SCHEMĂ MONOFILARĂ</text>
      <SingleLine x={30} y={44} q={q} />
      <Caption x={110} y={150} title="SCHEMĂ ELECTRICĂ MONOFILARĂ" scale="fără scară" />
      {notes.map((l, i) => <text key={i} x={25} y={170 + i * 3.6} fontSize={FS.small} fontWeight={i === 0 ? "bold" : undefined}>{l}</text>)}

      <text x={ox - 10} y={26} fontSize={FS.title} fontWeight="bold">AMPLASARE APARATE</text>
      <PlacementPlan modules={modules} ox={ox} oy={oy} denom={denom} points={points} />
      <Caption x={315} y={oy + H + 14} title="PLAN — INSTALAȚIA ELECTRICĂ" scale={`1:${denom}`} />
      <g>
        {(() => {
          const ly = oy + H + 26;
          return (
            <g>
              <Socket x={265} y={ly} side="south" /><text x={270} y={ly + 0.6} fontSize={FS.small}>priză cu împământare (C2)</text>
              <Switch x={265} y={ly + 6} /><text x={270} y={ly + 6.6} fontSize={FS.small}>întrerupător dublu (C1)</text>
              <Light x={325} y={ly} /><text x={330} y={ly + 0.6} fontSize={FS.small}>corp de iluminat LED</text>
              <Panel x={325} y={ly + 6} /><text x={330} y={ly + 6.6} fontSize={FS.small}>tablou anexă TE-A</text>
              <line x1={262} y1={ly + 12} x2={268} y2={ly + 12} stroke="#C62828" strokeWidth={LW.thin} strokeDasharray="0.8 0.8" />
              <text x={270} y={ly + 12.6} fontSize={FS.small}>traseu iluminat</text>
              <line x1={322} y1={ly + 12} x2={328} y2={ly + 12} stroke="#1565C0" strokeWidth={LW.thin} strokeDasharray="2 1" />
              <text x={330} y={ly + 12.6} fontSize={FS.small}>traseu prize (trasee orientative)</text>
            </g>
          );
        })()}
      </g>
    </g>
  );
}
