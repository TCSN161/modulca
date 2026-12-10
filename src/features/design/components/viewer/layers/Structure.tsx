"use client";

/** 5.20: the schematic timber frame (frameModel.ts), one instanced mesh per member kind. */
import { useMemo } from "react";
import { buildFrame, type FrameKind } from "../frameModel";
import { InstancedBoxes } from "../InstancedBoxes";
import type { Box, ModuleInfo } from "../houseModel";

export const FRAME_COLORS: Record<FrameKind, string> = {
  post: "#7a4f30",
  frame: "#b98553",
  stud: "#d2a56c",
  batten: "#e6c995",
  floor: "#a47a52",
  roof: "#a47a52",
  board: "#d9c79c",
};

export function Structure({ house, panels, boards }: {
  house: ModuleInfo[];
  /** Face panel studs and battens. */
  panels: boolean;
  /** OSB decks (floor, roof). */
  boards: boolean;
}) {
  const byKind = useMemo(() => {
    const out = new Map<FrameKind, Box[]>();
    for (const h of house) {
      for (const m of buildFrame(h)) {
        const list = out.get(m.kind) ?? [];
        list.push({ s: m.s, p: [m.p[0] + h.x, m.p[1] + h.heights.baseM, m.p[2] + h.z] });
        out.set(m.kind, list);
      }
    }
    return out;
  }, [house]);

  return (
    <group>
      {[...byKind.entries()]
        .filter(([kind]) => (panels || (kind !== "stud" && kind !== "batten")) && (boards || kind !== "board"))
        .map(([kind, list]) => (
          <InstancedBoxes key={kind} boxes={list} color={FRAME_COLORS[kind]} vary={0.012} opacity={kind === "board" ? 0.4 : 1} />
        ))}
    </group>
  );
}
