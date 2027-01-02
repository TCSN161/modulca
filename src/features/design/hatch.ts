/**
 * The serving hatch of a "kiosk" module: saved as a window (annexTypes.ts), drawn open in 3D:
 * and on the sheets: no glass, a flap held up outside and a serving shelf under it.
 */
export const isHatch = (moduleType: string | undefined, wallType: string) => moduleType === "kiosk" && wallType === "window";

/** Outside the wall, m: how far the raised flap and the serving shelf stand out. */
export const HATCH = { flapOut: 0.9, shelfOut: 0.35, thick: 0.04 };
