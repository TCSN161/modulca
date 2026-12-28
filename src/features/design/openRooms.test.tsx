import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { BUILDING_PRESETS } from "@/shared/types";
import { normalizeDossier } from "@/features/permit-package/dossier/types";
import { p3SaleEligibility } from "@/features/permit-package/sales/eligibilityP3";
import OpenRoomNotes from "./components/shared/OpenRoomNotes";
import { FRONT_HALL_PRESETS, HALF_BATH_PRESETS } from "./halfBathLayouts";
import { buildModules } from "./landSync";
import { openRooms } from "./openRooms";
import { presetCells } from "./projectTemplate";
import { joinModules, withInteriorWall } from "./rooms";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));

const house = (...types: string[]) =>
  buildModules(types.map((moduleType, col) => ({ row: 0, col, moduleType })), { floor: "oak", wall: "white" });
const found = (mods: ReturnType<typeof house>) => openRooms(mods).map((r) => [r.module.label, r.level, ...r.sides.map((s) => s.side)]);

describe("openRooms", () => {
  it("every ready-made house is silent", () => {
    for (const p of BUILDING_PRESETS) expect(found(buildModules(presetCells(p), { floor: "oak", wall: "white" })), p.id).toEqual([]);
  }, 30_000); // builds and furnishes every template

  it("bathroom joined to the hallway: a warning naming both; closed again: silent", () => {
    const open = joinModules(house("bathroom", "hallway"), ["0,0", "0,1"]);
    expect(openRooms(open)[0]).toMatchObject({ level: "warn", sides: [{ side: "east", to: { moduleType: "hallway" } }] });
    expect(found(withInteriorWall(open, 0, 0, "east", "door"))).toEqual([]);
  });

  it("a wall on one of the two modules is a wall", () => {
    const mods = joinModules(house("bathroom", "hallway"), ["0,0", "0,1"]);
    mods[1] = { ...mods[1], wallConfigs: { ...mods[1].wallConfigs, west: "solid" } };
    expect(found(mods)).toEqual([]);
  });

  it("bedroom open to the living room: only a note; warnings come first", () => {
    expect(found(joinModules(house("bedroom", "living"), ["0,0", "0,1"]))).toEqual([["BEDROOM", "note", "east"]]);
    const both = joinModules(house("bedroom", "hallway", "bathroom"), ["0,0", "0,1", "0,2"]);
    expect(found(both)).toEqual([["BATHROOM", "warn", "west"], ["BEDROOM", "note", "east"]]);
  });

  it("no noise: same room type, one-module house", () => {
    expect(found(joinModules(house("bedroom", "bedroom"), ["0,0", "0,1"]))).toEqual([]);
    expect(found(joinModules(house("bathroom", "bathroom"), ["0,0", "0,1"]))).toEqual([]);
    const [one] = house("bedroom");
    expect(found([{ ...one, wallConfigs: { ...one.wallConfigs, north: "none" } }])).toEqual([]);
  });

  it("bathroom with no wall to the outside is told too", () => {
    const [bath, hall] = house("bathroom", "hallway");
    const open = { ...bath, wallConfigs: { ...bath.wallConfigs, north: "none" as const } };
    expect(openRooms([open, hall])).toMatchObject([{ level: "warn", sides: [{ side: "north" }] }]);
    expect(openRooms([open, hall])[0].sides[0].to).toBeUndefined();
  });

  it("own hall across the front may be open; a hall beside the bathroom may not", () => {
    const mods = joinModules(house("bathroom", "living"), ["0,0", "0,1"]);
    const as = (layoutPreset: string, layoutRotation: 0 | 270) => found([{ ...mods[0], layoutPreset, layoutRotation }, mods[1]]);
    expect(as(FRONT_HALL_PRESETS[0].id, 270)).toEqual([]); // hall side turned from south to east
    expect(as(FRONT_HALL_PRESETS[0].id, 0)).toHaveLength(1);
    expect(as(HALF_BATH_PRESETS[0].id, 270)).toHaveLength(1);
  });

  it("the P3 check is not blocked by it", () => {
    const dossier = normalizeDossier({
      fullName: "Ana Exemplu", siteAddress: "Str. Livezii nr. 12", locality: "com. Exemplu", county: "Ilfov", cadastralNo: "654321",
      rural: "yes", outsideProtected: "yes", otherAnnexesM2: 0, p3: { intravilan: "yes", metropolitan: "no" },
    });
    const mods = joinModules(house("office", "bathroom"), ["0,0", "0,1"]).map((m) => ({ ...m, heightVariant: "medium" as const }));
    expect(found(mods)).toHaveLength(1);
    expect(p3SaleEligibility(mods, dossier)).toEqual({ ok: true, reasons: [] });
  });
});

describe("OpenRoomNotes", () => {
  afterEach(cleanup);
  const show = (locale: string, messages: typeof ro, types: string[]) => {
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        <OpenRoomNotes modules={joinModules(house(...types), types.map((_, i) => `0,${i}`))} changeHref="/project/p1/configure" />
      </NextIntlClientProvider>,
    );
    return screen.queryByTestId("open-rooms")?.textContent;
  };

  it("RO, EN, NL name the room, the side and what to do", () => {
    expect(show("ro", ro, ["bathroom", "hallway"])).toBe("Atenție. BAIE: deschis spre HOL (est). Pune acolo un perete plin sau un perete cu ușă. Dacă așa vrei, poți continua. Schimbă pereții");
    cleanup();
    expect(show("en", en as unknown as typeof ro, ["bathroom", "hallway"])).toMatch(/^Warning\. BATHROOM: open to HALLWAY \(east\)\. Put a full wall/);
    cleanup();
    expect(show("nl", nl as unknown as typeof ro, ["bedroom", "living"])).toMatch(/^Tip\. SLAAPKAMER: open naar WOONKAMER \(oost\)\. Dat is prima voor een studio/);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/project/p1/configure");
  });

  it("nothing on the page when every room is fine", () => {
    expect(show("ro", ro, ["kitchen", "living"])).toBeUndefined();
  });
});
