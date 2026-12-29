/**
 * Saved renders keep an English label and description made by the app
 * ("BEDROOM02 — Scandinavian AI Render"). They are read back here so every
 * screen can show the room and the style in its own language.
 */
import { STYLE_DIRECTIONS } from "../../styles";

const AUTO_LABEL = /^(.+?) — (?:(.+) )?AI Render$/;
const AUTO_DESCRIPTION = /interior design visualization of .+\bGenerated via /i;

/** The label stored with a new render; no style word when none was chosen. */
export function autoRenderLabel(room: string, style?: string): string {
  return `${room} — ${style ? `${style} ` : ""}AI Render`;
}

/** Label for the screen. Older renders say "Modern" when no style was chosen: not a style of ours, so left out. */
export function shownRenderLabel(
  render: { moduleType: string; label: string },
  room: (moduleType: string, label: string) => string,
  style: (label: string) => string,
): string {
  const m = AUTO_LABEL.exec(render.label);
  if (!m) return room(render.moduleType, render.label);
  const name = room(render.moduleType, m[1]);
  return m[2] && STYLE_DIRECTIONS.some((s) => s.label === m[2]) ? `${name} — ${style(m[2])}` : name;
}

export function isAutoRenderDescription(description: string): boolean {
  return AUTO_DESCRIPTION.test(description);
}
