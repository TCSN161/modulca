"use client";

/** 5.20 E3: four hold-to-walk buttons, for touch screens (and a mouse). */
import type { MutableRefObject, PointerEvent } from "react";
import { useTranslations } from "next-intl";
import type { WalkInput } from "./walkModel";

const BUTTONS: { id: "forward" | "back" | "left" | "right"; axis: keyof WalkInput; value: number; arrow: string; cell: string }[] = [
  { id: "forward", axis: "forward", value: 1, arrow: "▲", cell: "col-start-2 row-start-1" },
  { id: "left", axis: "strafe", value: -1, arrow: "◀", cell: "col-start-1 row-start-2" },
  { id: "back", axis: "forward", value: -1, arrow: "▼", cell: "col-start-2 row-start-2" },
  { id: "right", axis: "strafe", value: 1, arrow: "▶", cell: "col-start-3 row-start-2" },
];

export function WalkPad({ pad }: { pad: MutableRefObject<WalkInput> }) {
  const t = useTranslations("viewer3d.walk");
  const hold = (axis: keyof WalkInput, value: number) => (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pad.current[axis] = value;
  };
  const release = (axis: keyof WalkInput) => () => {
    pad.current[axis] = 0;
  };

  return (
    <div className="absolute bottom-2 left-2 grid select-none grid-cols-3 gap-1" style={{ touchAction: "none" }}>
      {BUTTONS.map((b) => (
        <button
          key={b.id}
          aria-label={t(b.id)}
          onPointerDown={hold(b.axis, b.value)}
          onPointerUp={release(b.axis)}
          onPointerCancel={release(b.axis)}
          onLostPointerCapture={release(b.axis)}
          onContextMenu={(e) => e.preventDefault()}
          className={`${b.cell} h-11 w-11 rounded-xl bg-white/85 text-sm text-gray-700 shadow active:bg-brand-teal-800 active:text-white`}
        >
          {b.arrow}
        </button>
      ))}
    </div>
  );
}
