"use client";

/**
 * A2 (Costin, 8 Dec 2026): rooms of 2+ modules in Configure → All Modules.
 * - Click the line between two modules → "Aceeași cameră (deschis)" /
 *   "Perete cu ușă" / "Perete plin" (set on both modules).
 * - Shift + click modules → "Unește în cameră" / "Separă".
 * No new data: a room is the modules joined by open walls (rooms.ts).
 */
import { useLocale } from "next-intl";
import { useDesignStore, type WallSide, type WallType } from "../../store";
import { ROOM_UI, uiLocale } from "../../rules/uiText";
import { canJoin } from "../../rooms";

export interface WallMenuState { row: number; col: number; side: WallSide; x: number; y: number }

const CHOICES: { type: WallType; text: keyof typeof ROOM_UI }[] = [
  { type: "shared", text: "same" },
  { type: "door", text: "door" },
  { type: "solid", text: "solid" },
];

/** Popover at the clicked line between two modules. */
export function WallBetweenMenu({ menu, onClose }: { menu: WallMenuState; onClose: () => void }) {
  const lang = uiLocale(useLocale());
  const setInteriorWall = useDesignStore((s) => s.setInteriorWall);
  const current = useDesignStore((s) => s.modules.find((m) => m.row === menu.row && m.col === menu.col)?.wallConfigs?.[menu.side]);
  const active = current === "none" ? "shared" : current;
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden />
      <div
        role="menu"
        data-testid="wall-between-menu"
        className="fixed z-50 w-56 rounded-lg border border-gray-200 bg-white p-2 shadow-xl"
        style={{ left: menu.x + 8, top: menu.y + 8 }}
      >
        <div className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">{ROOM_UI.wallBetween[lang]}</div>
        {CHOICES.map(({ type, text }) => (
          <button
            key={type}
            role="menuitemradio"
            aria-checked={active === type}
            onClick={() => { setInteriorWall(menu.row, menu.col, menu.side, type); onClose(); }}
            className={`block w-full rounded-md px-2 py-1.5 text-left text-xs ${
              active === type ? "bg-brand-teal-50 font-semibold text-brand-teal-800" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            {ROOM_UI[text][lang]}
          </button>
        ))}
      </div>
    </>
  );
}

/** Bar above the plan: hint, or join / separate for the Shift-selected modules. */
export function RoomSelectionBar({ keys, onClear }: { keys: string[]; onClear: () => void }) {
  const lang = uiLocale(useLocale());
  const joinModules = useDesignStore((s) => s.joinModules);
  const separateModules = useDesignStore((s) => s.separateModules);
  if (keys.length < 2) {
    return <p className="max-w-xl text-center text-[11px] text-gray-500">{ROOM_UI.multiHint[lang]}</p>;
  }
  const ok = canJoin(keys);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm" data-testid="room-selection-bar">
      <span className="text-xs text-gray-600">{ROOM_UI.selected[lang].replace("{n}", String(keys.length))}</span>
      <button
        disabled={!ok}
        onClick={() => { joinModules(keys); onClear(); }}
        className="rounded-md bg-brand-teal-800 px-3 py-1 text-xs font-semibold text-white disabled:opacity-40"
      >
        {ROOM_UI.join[lang]}
      </button>
      <button
        disabled={!ok}
        onClick={() => { separateModules(keys); onClear(); }}
        className="rounded-md border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-700 disabled:opacity-40"
      >
        {ROOM_UI.separate[lang]}
      </button>
      <button onClick={onClear} className="ml-1 text-xs text-gray-400 hover:text-gray-600">{ROOM_UI.close[lang]}</button>
    </div>
  );
}
