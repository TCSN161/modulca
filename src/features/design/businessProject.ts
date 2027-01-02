import { SALES_OFFICE_PRESETS } from "./businessLayouts";
import { FIRM_PRESETS } from "./firmLayouts";
import { INFO_PRESETS } from "./shopLayouts";

/**
 * Made for a business (a serving hatch, a small shop, a room for services, or an office that only a business template asks for): commercial use, so the building permit
 * route, and the price of the module does not cover the fittings. Offices, and cabins let to guests, are not
 * recognised from the plan: there the owner answers in the permit questions.
 */
export const isBusinessProject = (modules: { moduleType: string; layoutPreset?: string }[]): boolean =>
  modules.some((m) => m.moduleType === "kiosk" || m.moduleType === "small-shop" || m.moduleType === "service-room" || (m.moduleType === "office" && [...SALES_OFFICE_PRESETS, ...FIRM_PRESETS, ...INFO_PRESETS].some((p) => p.id === m.layoutPreset)));
