import Image from "next/image";

/**
 * A ready-made building seen from above: our own Blender render, 800 × 600, made with
 * scripts/blender/plan_topview.py. After a change to BUILDING_PRESETS or to the furnished
 * layouts, render it again (steps in planSymbols/exportPlan3d.test.ts).
 */
export function PresetPlanImage({ id, className = "", alt = "" }: { id: string; className?: string; alt?: string }) {
  // decorative in the lists, where the name and the size stand next to it; `unoptimized` because the file is already small
  return <Image src={`/images/plans/${id}.webp`} alt={alt} width={800} height={600} unoptimized className={`aspect-[4/3] w-full object-cover ${className}`} />;
}
