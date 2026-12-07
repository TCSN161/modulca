import type { LayoutPreset } from "../../layouts";

/**
 * 5.17 — small top view of a preset: the 3 × 3 m module (0.25 m walls,
 * north up) and each furniture footprint. Items marked `outside` (the
 * summer-kitchen grill) are drawn dashed beyond the wall.
 */
export default function PresetPlanThumb({ preset, size = 96 }: { preset: LayoutPreset; size?: number }) {
  return (
    <svg
      viewBox="-0.2 -0.2 4.6 3.4"
      width={size}
      height={(size * 3.4) / 4.6}
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x={0.125} y={0.125} width={2.75} height={2.75} fill="#F5F3EF" stroke="#3F4A3C" strokeWidth={0.25} />
      {preset.furniture.map((f) => (
        <rect
          key={f.id}
          x={f.x}
          y={f.z}
          width={f.width}
          height={f.depth}
          rx={0.03}
          fill={f.outside ? "none" : f.color}
          stroke={f.outside ? "#B45309" : "#00000033"}
          strokeWidth={f.outside ? 0.04 : 0.02}
          strokeDasharray={f.outside ? "0.08 0.06" : undefined}
        />
      ))}
    </svg>
  );
}
