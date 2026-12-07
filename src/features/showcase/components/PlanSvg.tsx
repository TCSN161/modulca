/**
 * Schematic top view of a use: 3 × 3 m modules side by side with the furniture
 * of the same data the concept render uses. South (entry) is at the bottom.
 * Not a construction drawing.
 */
import { moduleItems, type UseCase } from "../uses";

const WALL = "#1C1C19";

export default function PlanSvg({ use, label, className }: { use: UseCase; label: string; className?: string }) {
  const width = use.modules.length * 3;
  return (
    <svg viewBox={`-0.15 -0.15 ${width + 0.3} 3.3`} role="img" aria-label={label} className={className}>
      <rect x={0} y={0} width={width} height={3} fill="#FEFDFB" />
      {use.modules.map((m, i) => {
        const ox = i * 3;
        const prev = use.modules[i - 1];
        return (
          <g key={i}>
            {moduleItems(m)
              .filter((it) => !it.outside)
              .map((it) => (
                <rect
                  key={it.id}
                  x={ox + it.x}
                  y={it.z}
                  width={it.width}
                  height={it.depth}
                  rx={0.04}
                  fill={it.mountY ? "none" : "#E8E2D6"}
                  stroke="#8A7F6C"
                  strokeWidth={0.02}
                />
              ))}
            {m.front !== "open" && <rect x={ox} y={0} width={3} height={0.12} fill={WALL} />}
            {m.front === "solid" && <rect x={ox} y={2.88} width={3} height={0.12} fill={WALL} />}
            {m.front === "doors" && (
              <>
                <rect x={ox} y={2.88} width={0.6} height={0.12} fill={WALL} />
                <rect x={ox + 2.4} y={2.88} width={0.6} height={0.12} fill={WALL} />
              </>
            )}
            {m.front === "glass" && <rect x={ox} y={2.9} width={3} height={0.06} fill="#7FA6B5" />}
            {m.front === "open" && (
              <rect x={ox} y={0} width={3} height={3} fill="none" stroke="#8A9A5B" strokeWidth={0.025} strokeDasharray="0.14 0.1" />
            )}
            {i === 0 && m.front !== "open" && <rect x={0} y={0} width={0.12} height={3} fill={WALL} />}
            {i === use.modules.length - 1 && m.front !== "open" && <rect x={width - 0.12} y={0} width={0.12} height={3} fill={WALL} />}
            {prev && (
              <line x1={ox} y1={0} x2={ox} y2={3} stroke="#8A7F6C" strokeWidth={0.03} strokeDasharray="0.1 0.08" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
