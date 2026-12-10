"use client";

/**
 * 5.29: the door of one wall in the Design step: position (left / centre /
 * right, seen from outside), swing (in / out) and hinge (left / right). Writes
 * ModuleConfig.doors (door.ts); the plan, 3D, rules and P2 all read it. The
 * layout rules re-run at once and the door findings (swing zone blocked,
 * sauna door opening inwards) show right under the buttons.
 */
import { useMemo } from "react";
import { useLocale } from "next-intl";
import { useDesignStore, type ModuleConfig, type WallSide } from "../../store";
import {
  DOOR_HINGES, DOOR_POSITIONS, DOOR_SWINGS, resolveDoor,
  type DoorHinge, type DoorPosition, type DoorSpec, type DoorSwing,
} from "../../door";
import { getModuleLayout } from "../../layoutRotation";
import { LAYOUT_RULES } from "../../rules/rules";
import { uiLocale, type UiLocale } from "../../rules/uiText";
import { roomViolations } from "../visualize/RuleWarningsPanel";

type T = Record<UiLocale, string>;

export const DOOR_UI = {
  position: { ro: "Ușă", en: "Door", nl: "Deur" },
  swing: { ro: "Deschidere", en: "Opens", nl: "Draait" },
  hinge: { ro: "Balamale", en: "Hinges", nl: "Scharnieren" },
  fromOutside: { ro: "văzut din exterior", en: "seen from outside", nl: "van buiten gezien" },
  ok: { ro: "Mobila încape cu ușa așa.", en: "The furniture fits with this door.", nl: "Het meubilair past met deze deur." },
  left: { ro: "stânga", en: "left", nl: "links" },
  center: { ro: "centru", en: "centre", nl: "midden" },
  right: { ro: "dreapta", en: "right", nl: "rechts" },
  in: { ro: "interior", en: "inwards", nl: "naar binnen" },
  out: { ro: "exterior", en: "outwards", nl: "naar buiten" },
} satisfies Record<string, T>;

function Choice<V extends string>({ label, value, options, text, onPick, testId }: {
  label: string; value: V; options: readonly V[]; text: (v: V) => string; onPick: (v: V) => void; testId: string;
}) {
  return (
    <div className="flex items-center gap-1" data-testid={testId}>
      <span className="min-w-[62px] text-[9px] text-gray-400">{label}:</span>
      <div className="flex flex-1 gap-0.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={o === value}
            onClick={() => onPick(o)}
            className={`flex-1 rounded px-1 py-0.5 text-[9px] font-medium transition-colors ${
              o === value ? "bg-brand-teal-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {text(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function DoorControls({ mod, side }: { mod: ModuleConfig; side: WallSide }) {
  const lang = uiLocale(useLocale());
  const setDoor = useDesignStore((s) => s.setDoor);
  const modules = useDesignStore((s) => s.modules);
  const door = resolveDoor(mod, side);
  const pick = (patch: DoorSpec) => setDoor(mod.row, mod.col, side, patch);

  // Door findings of the room, re-checked on every change
  const findings = useMemo(() => {
    const { furniture } = getModuleLayout(mod);
    const { violations, labels } = roomViolations(mod, modules);
    const names = (ids: string[]) => ids.map((id) => labels[id] ?? furniture.find((f) => f.id === id)?.label ?? id).join(", ");
    return violations
      .filter((v) => /door/i.test(v.detail))
      .map((v) => ({ key: `${v.ruleId}-${v.items.join(",")}`, text: LAYOUT_RULES.find((r) => r.id === v.ruleId)?.text[lang] ?? v.ruleId, items: names(v.items) }));
  }, [mod, modules, lang]);

  return (
    <div className="mt-1 space-y-1 rounded border border-gray-100 bg-gray-50 p-1.5" data-testid={`door-controls-${side}`}>
      <Choice<DoorPosition> label={DOOR_UI.position[lang]} value={door.position} options={DOOR_POSITIONS}
        text={(v) => DOOR_UI[v][lang]} onPick={(position) => pick({ position, hinge: position === "center" ? door.hinge : position })} testId="door-position" />
      <Choice<DoorSwing> label={DOOR_UI.swing[lang]} value={door.swing} options={DOOR_SWINGS}
        text={(v) => DOOR_UI[v][lang]} onPick={(swing) => pick({ swing })} testId="door-swing" />
      <Choice<DoorHinge> label={DOOR_UI.hinge[lang]} value={door.hinge} options={DOOR_HINGES}
        text={(v) => DOOR_UI[v][lang]} onPick={(hinge) => pick({ hinge })} testId="door-hinge" />
      <p className="text-[9px] text-gray-400">({DOOR_UI.fromOutside[lang]})</p>
      {findings.length === 0 ? (
        <p className="text-[9px] text-green-700" data-testid="door-ok">{DOOR_UI.ok[lang]}</p>
      ) : (
        <ul className="space-y-0.5" data-testid="door-findings">
          {findings.map((f) => (
            <li key={f.key} className="text-[9px] leading-snug text-red-700">
              {f.text}{f.items && <span className="text-gray-500"> · {f.items}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
