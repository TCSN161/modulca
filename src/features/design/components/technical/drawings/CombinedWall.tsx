import { DoorTechSvg } from "../../shared/DoorPlanSvg";
import type { WallSide, WallType } from "../../../store";
import type { Door } from "../../../door";

/**
 * Wall segment of the combined plan (Technical tab). 5.36: moved out of
 * CombinedFloorPlanDrawing; the caller passes the type to draw from
 * sharedWalls.drawnWallType, so a shared wall reaches here once (its owner).
 */
export default function CombinedWall({
  wt, x, y, len, thick, orient, S, swingDir, side, door,
}: {
  wt: WallType;
  x: number; y: number;
  len: number; thick: number;
  orient: "h" | "v";
  S: number;
  swingDir: "up" | "down" | "left" | "right";
  side: WallSide;
  /** 5.29: exterior door data (door.ts); undefined between two modules. */
  door?: Door;
}) {
  const isH = orient === "h";
  const doorW = 900 * S;
  const winW = (wt === "window-high" ? 600 : 1200) * S; // A2: small high window 60 cm

  // None: no rendering
  if (wt === "none") return null;

  // Shared: dotted centerline
  if (wt === "shared") {
    return isH
      ? <line x1={x} y1={y + thick / 2} x2={x + len} y2={y + thick / 2} stroke="#888" strokeWidth="0.4" strokeDasharray="1.5,3" />
      : <line x1={x + thick / 2} y1={y} x2={x + thick / 2} y2={y + len} stroke="#888" strokeWidth="0.4" strokeDasharray="1.5,3" />;
  }

  // Solid wall — filled black with insulation pattern overlay
  if (wt === "solid") {
    return isH ? (
      <g>
        <rect x={x} y={y} width={len} height={thick} fill="#000" stroke="none" />
        <rect x={x + 0.5} y={y + 0.5} width={len - 1} height={thick - 1} fill="url(#cp-insulation)" />
      </g>
    ) : (
      <g>
        <rect x={x} y={y} width={thick} height={len} fill="#000" stroke="none" />
        <rect x={x + 0.5} y={y + 0.5} width={thick - 1} height={len - 1} fill="url(#cp-insulation)" />
      </g>
    );
  }

  // 5.29: exterior door from the door data
  if (wt === "door" && door) {
    return <DoorTechSvg side={side} door={door} x={x} y={y} len={len} thick={thick} />;
  }

  // Door (between two modules)
  if (wt === "door") {
    const gap = (len - doorW) / 2;
    return isH ? (
      <g>
        <rect x={x} y={y} width={gap} height={thick} fill="#000" />
        <rect x={x + gap + doorW} y={y} width={len - gap - doorW} height={thick} fill="#000" />
        {/* Door swing arc */}
        {swingDir === "up" && (
          <g>
            <line x1={x + gap} y1={y} x2={x + gap} y2={y - doorW} stroke="#000" strokeWidth="0.5" />
            <path d={`M ${x + gap} ${y - doorW} A ${doorW} ${doorW} 0 0 1 ${x + gap + doorW} ${y}`} fill="none" stroke="#000" strokeWidth="0.3" />
          </g>
        )}
        {swingDir === "down" && (
          <g>
            <line x1={x + gap} y1={y + thick} x2={x + gap} y2={y + thick + doorW} stroke="#000" strokeWidth="0.5" />
            <path d={`M ${x + gap} ${y + thick + doorW} A ${doorW} ${doorW} 0 0 0 ${x + gap + doorW} ${y + thick}`} fill="none" stroke="#000" strokeWidth="0.3" />
          </g>
        )}
      </g>
    ) : (
      <g>
        <rect x={x} y={y} width={thick} height={gap} fill="#000" />
        <rect x={x} y={y + gap + doorW} width={thick} height={len - gap - doorW} fill="#000" />
        {swingDir === "right" && (
          <g>
            <line x1={x + thick} y1={y + gap} x2={x + thick + doorW} y2={y + gap} stroke="#000" strokeWidth="0.5" />
            <path d={`M ${x + thick + doorW} ${y + gap} A ${doorW} ${doorW} 0 0 1 ${x + thick} ${y + gap + doorW}`} fill="none" stroke="#000" strokeWidth="0.3" />
          </g>
        )}
        {swingDir === "left" && (
          <g>
            <line x1={x} y1={y + gap} x2={x - doorW} y2={y + gap} stroke="#000" strokeWidth="0.5" />
            <path d={`M ${x - doorW} ${y + gap} A ${doorW} ${doorW} 0 0 0 ${x} ${y + gap + doorW}`} fill="none" stroke="#000" strokeWidth="0.3" />
          </g>
        )}
      </g>
    );
  }

  // Window
  if (wt === "window" || wt === "window-high") {
    const gap = (len - winW) / 2;
    return isH ? (
      <g>
        <rect x={x} y={y} width={gap} height={thick} fill="#000" />
        <rect x={x + gap + winW} y={y} width={len - gap - winW} height={thick} fill="#000" />
        {/* Double glass line */}
        <line x1={x + gap + 1} y1={y + thick * 0.35} x2={x + gap + winW - 1} y2={y + thick * 0.35} stroke="#4DA6FF" strokeWidth="0.8" />
        <line x1={x + gap + 1} y1={y + thick * 0.65} x2={x + gap + winW - 1} y2={y + thick * 0.65} stroke="#4DA6FF" strokeWidth="0.8" />
        {/* Jamb lines */}
        <line x1={x + gap} y1={y} x2={x + gap} y2={y + thick} stroke="#000" strokeWidth="0.3" />
        <line x1={x + gap + winW} y1={y} x2={x + gap + winW} y2={y + thick} stroke="#000" strokeWidth="0.3" />
      </g>
    ) : (
      <g>
        <rect x={x} y={y} width={thick} height={gap} fill="#000" />
        <rect x={x} y={y + gap + winW} width={thick} height={len - gap - winW} fill="#000" />
        {/* Double glass line */}
        <line x1={x + thick * 0.35} y1={y + gap + 1} x2={x + thick * 0.35} y2={y + gap + winW - 1} stroke="#4DA6FF" strokeWidth="0.8" />
        <line x1={x + thick * 0.65} y1={y + gap + 1} x2={x + thick * 0.65} y2={y + gap + winW - 1} stroke="#4DA6FF" strokeWidth="0.8" />
        {/* Jamb lines */}
        <line x1={x} y1={y + gap} x2={x + thick} y2={y + gap} stroke="#000" strokeWidth="0.3" />
        <line x1={x} y1={y + gap + winW} x2={x + thick} y2={y + gap + winW} stroke="#000" strokeWidth="0.3" />
      </g>
    );
  }

  // Fallback: solid
  return isH
    ? <rect x={x} y={y} width={len} height={thick} fill="#000" />
    : <rect x={x} y={y} width={thick} height={len} fill="#000" />;
}
