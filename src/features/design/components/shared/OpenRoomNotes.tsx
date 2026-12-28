"use client";

/**
 * Bathroom / bedroom with an open side: a warning or a gentle note, above the
 * plan in Configure and before the order on the package page. Never blocks.
 */
import { useMemo } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useModuleText } from "@/i18n/useModuleText";
import { OPEN_ROOM_UI, openRooms, type OpenRoom } from "../../openRooms";
import { DIR_TEXT, SEVERITY_TEXT, uiLocale } from "../../rules/uiText";
import type { ModuleConfig } from "../../store";

const STYLE = {
  warn: { box: "border-amber-300 bg-amber-50 text-amber-900", title: SEVERITY_TEXT.warn },
  note: { box: "border-gray-200 bg-white text-gray-600", title: SEVERITY_TEXT.recommend },
} as const;

/** @param changeHref where the walls are changed, when that is another page. */
export default function OpenRoomNotes({ modules, changeHref }: { modules: ModuleConfig[]; changeHref?: string }) {
  const rooms = useMemo(() => openRooms(modules), [modules]);
  return rooms.length ? <Notes rooms={rooms} changeHref={changeHref} /> : null;
}

function Notes({ rooms, changeHref }: { rooms: OpenRoom[]; changeHref?: string }) {
  const lang = uiLocale(useLocale());
  const { roomLabel } = useModuleText();
  const name = (m: ModuleConfig) => roomLabel(m.moduleType, m.label);
  return (
    <ul className="w-full max-w-xl space-y-2" data-testid="open-rooms">
      {rooms.map(({ module, level, sides }) => {
        const to = sides
          .map((s) => `${s.to ? name(s.to) : OPEN_ROOM_UI.outside[lang]} (${DIR_TEXT[s.side][lang]})`)
          .join(` ${OPEN_ROOM_UI.and[lang]} `);
        return (
          <li key={`${module.row},${module.col}`} data-level={level} className={`rounded-lg border px-3 py-2 text-sm leading-snug ${STYLE[level].box}`}>
            <strong>{STYLE[level].title[lang]}.</strong>{" "}
            {OPEN_ROOM_UI[level][lang].replace("{room}", () => name(module)).replace("{to}", () => to)}
            {changeHref && (
              <> <Link href={changeHref} className="font-semibold underline">{OPEN_ROOM_UI.change[lang]}</Link></>
            )}
          </li>
        );
      })}
    </ul>
  );
}
