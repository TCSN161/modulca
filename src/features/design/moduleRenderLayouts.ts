/**
 * Presets modelled on Costin's module renders (padureata.ro, "The Cube House").
 * Added after the existing presets of each room type; same frame as layouts.ts
 * (metres, interior 0.25–2.75, north = the long-window wall, door centred south).
 *
 * Where a render does not fit the 2.5 m interior with that door:
 *  - bedroom: a 200 cm bed with its head north runs into the door swing, so the
 *    head is on the west window wall and there is no room for nightstands;
 *  - dining: 180 × 90 + chairs is 197 cm deep (185 free), so the table is 160 × 80.
 * Rule results are recorded in rules/__snapshots__/check.test.ts.snap.
 *
 * Type-only import from layouts.ts (layouts.ts merges these into ROOM_LAYOUTS).
 */
import type { LayoutPreset, PresetText } from "./layouts";

type Texts = { label: PresetText; description: PresetText; note?: PresetText };
type Rest = Omit<LayoutPreset, "label" | "description" | "tier" | "name" | "about" | "note">;

const preset = ({ label, description, note }: Texts, rest: Rest): LayoutPreset => ({
  ...rest, label: label.en, description: description.en, name: label, about: description, note, tier: "free",
});

const WOOD = "#C4A882";
const CABINET = "#E8E0D0";
const PARTITION = "#F0EDE5";

export const MODULE_RENDER_PRESETS: Record<string, LayoutPreset[]> = {
  bathroom: [
    preset({
      label: { ro: "Baie + dressing", en: "Bathroom + Dressing", nl: "Badkamer + dressing" },
      description: {
        ro: "Dressing în față, perete cu ușă glisantă, apoi duș, lavoar și WC",
        en: "Dressing in front, partition with a sliding door, then shower, basin and WC",
        nl: "Dressing vooraan, scheidingswand met schuifdeur, daarachter douche, wastafel en toilet",
      },
    }, {
      id: "dressing",
      needsSolidWall: ["east", "north", "south", "west"],
      furniture: [
        { id: "shower", label: "Shower", x: 0.25, z: 0.25, width: 0.8, depth: 0.8, height: 2.1, color: "#D4E6F1" },
        { id: "vanity", label: "Vanity", x: 1.2, z: 0.25, width: 0.6, depth: 0.46, height: 0.85, color: CABINET },
        { id: "mirror", label: "Mirror", x: 1.2, z: 0.25, width: 0.6, depth: 0.03, height: 0.8, color: "#B8D4E3", mountY: 1.05 },
        { id: "toilet", label: "Toilet", x: 2.15, z: 0.75, width: 0.6, depth: 0.4, height: 1.14, color: "#F5F5F5", facing: "west" },
        { id: "partition-l", label: "Bathroom Partition", x: 0.25, z: 1.65, width: 0.85, depth: 0.08, height: 2.1, color: PARTITION },
        { id: "partition-r", label: "Bathroom Partition", x: 1.9, z: 1.65, width: 0.85, depth: 0.08, height: 2.1, color: PARTITION },
        // drawn slid open, so the 80 cm opening stays walkable
        { id: "door", label: "Partition Door", x: 1.9, z: 1.73, width: 0.8, depth: 0.04, height: 2.05, color: WOOD },
        { id: "wardrobe-l", label: "Wardrobe", x: 0.25, z: 1.8, width: 0.51, depth: 0.8, height: 2.2, color: "#A0926B", facing: "east" },
        { id: "wardrobe-r", label: "Wardrobe", x: 2.24, z: 1.8, width: 0.51, depth: 0.8, height: 2.2, color: "#A0926B", facing: "west" },
      ],
    }),
  ],
  kitchen: [
    preset({
      label: { ro: "În U sub fereastră", en: "U-Shape by the Window", nl: "U-vorm onder het raam" },
      description: {
        ro: "Blat în U: chiuveta sub fereastra lungă, plita și frigiderul sub blat pe laturi",
        en: "U-shaped worktop: sink under the long window, hob and under-counter fridge on the sides",
        nl: "U-vormig werkblad: spoelbak onder het lange raam, kookplaat en onderbouwkoelkast opzij",
      },
    }, {
      id: "u-shape",
      furniture: [
        { id: "corner-w", label: "Corner Cabinet", x: 0.25, z: 0.25, width: 0.6, depth: 0.6, height: 0.9, color: CABINET },
        { id: "counter-back-w", label: "Back Counter", x: 0.85, z: 0.25, width: 0.25, depth: 0.6, height: 0.9, color: CABINET },
        { id: "sink", label: "Sink Cabinet", x: 1.1, z: 0.25, width: 0.8, depth: 0.6, height: 0.9, color: CABINET },
        { id: "counter-back-e", label: "Back Counter", x: 1.9, z: 0.25, width: 0.25, depth: 0.6, height: 0.9, color: CABINET },
        { id: "corner-e", label: "Corner Cabinet", x: 2.15, z: 0.25, width: 0.6, depth: 0.6, height: 0.9, color: CABINET },
        { id: "stove", label: "Stove", x: 0.25, z: 0.85, width: 0.6, depth: 0.6, height: 0.9, color: "#D8D8D8", facing: "east" },
        { id: "counter-left", label: "Left Counter", x: 0.25, z: 1.45, width: 0.6, depth: 0.4, height: 0.9, color: CABINET, facing: "east" },
        { id: "fridge", label: "Under-counter Fridge", x: 2.17, z: 0.85, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
        { id: "counter-right", label: "Right Counter", x: 2.15, z: 1.4, width: 0.6, depth: 0.45, height: 0.9, color: CABINET, facing: "west" },
      ],
    }),
  ],
  office: [
    preset({
      label: { ro: "Blat lung la fereastră", en: "Long Worktop by the Window", nl: "Lang werkblad aan het raam" },
      description: {
        ro: "Blat de 2,5 m sub fereastră, două locuri",
        en: "2.5 m worktop under the window, two seats",
        nl: "Werkblad van 2,5 m onder het raam, twee plaatsen",
      },
    }, {
      id: "long-worktop",
      furniture: [
        // two desks end to end read as one worktop and keep the real 120 × 60 model
        { id: "desk-l", label: "Desk", x: 0.25, z: 0.25, width: 1.25, depth: 0.6, height: 0.75, color: WOOD },
        { id: "desk-r", label: "Desk", x: 1.5, z: 0.25, width: 1.25, depth: 0.6, height: 0.75, color: WOOD },
        { id: "chair-l", label: "Office Chair", x: 0.7, z: 0.95, width: 0.65, depth: 0.63, height: 1.0, color: "#3B4A7A", facing: "north" },
        { id: "chair-r", label: "Office Chair", x: 1.65, z: 0.95, width: 0.65, depth: 0.63, height: 1.0, color: "#B0AFA8", facing: "north" },
      ],
    }),
  ],
  bedroom: [
    preset({
      label: { ro: "Pat sub fereastră", en: "Bed under the Window", nl: "Bed onder het raam" },
      description: {
        ro: "Pat 160 × 200 cu tăblia pe peretele cu fereastră, nimic înalt în cameră",
        en: "160 × 200 bed with its headboard on the window wall, nothing tall in the room",
        nl: "Bed van 160 × 200 met het hoofdbord aan de raamwand, niets hoogs in de kamer",
      },
      note: {
        ro: "Tăblia stă sub fereastră: excepție de la regula BED-01, doar pentru această amenajare.",
        en: "The headboard is under a window: an exception to rule BED-01, for this layout only.",
        nl: "Het hoofdbord staat onder een raam: een uitzondering op regel BED-01, alleen voor deze indeling.",
      },
    }, {
      id: "window-bed",
      furniture: [
        { id: "bed", label: "Double Bed", x: 0.25, z: 0.25, width: 2.0, depth: 1.6, height: 0.5, color: "#C4A882", facing: "east" },
      ],
    }),
  ],
  living: [
    preset({
      label: { ro: "Masă de 6 la fereastră", en: "Table for 6 by the Window", nl: "Tafel voor 6 aan het raam" },
      description: {
        ro: "Masă 160 × 80 paralelă cu fereastra, câte trei scaune pe fiecare latură",
        en: "160 × 80 table parallel to the window, three chairs on each side",
        nl: "Tafel van 160 × 80 evenwijdig aan het raam, drie stoelen aan elke kant",
      },
    }, {
      id: "dining-six",
      furniture: [
        { id: "table", label: "Dining Table", x: 0.7, z: 0.65, width: 1.6, depth: 0.8, height: 0.75, color: WOOD },
        ...[0.775, 1.295, 1.815].flatMap((x, i) => [
          { id: `chair-n${i + 1}`, label: "Chair", x, z: 0.25, width: 0.41, depth: 0.41, height: 0.82, color: WOOD },
          { id: `chair-s${i + 1}`, label: "Chair", x, z: 1.44, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "north" as const },
        ]),
      ],
    }),
  ],
};
