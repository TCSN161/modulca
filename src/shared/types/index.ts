/**
 * Shared types used across all features.
 * This is the SINGLE SOURCE OF TRUTH for ModulCA business rules.
 */

/** All supported user types in the platform */
export type UserType =
  | "homeowner"       // Private homeowner (MVP primary user)
  | "commercial"      // Commercial operators (glamping, rentals)
  | "public"          // Public institutions
  | "ngo"             // NGOs and non-profits
  | "academia";       // Academic and research

/** Module room types with their visual properties */
export interface ModuleType {
  id: string;
  label: string;
  color: string;
  icon: string;
}

/** Finishing quality levels with pricing */
export interface FinishLevel {
  id: "basic" | "standard" | "premium";
  label: string;
  pricePerModule: number;
  /** A terrace with a roof or a gazebo: floor, posts, roof (Costin, 15 Dec 2026). No wall or joint reductions on top. */
  terraceCovered: number;
  /** A terrace without a roof: only the deck. */
  terraceOpen: number;
}

// ─── Business Constants ───────────────────────────────────────

export const MODULE_TYPES: ModuleType[] = [
  { id: "bedroom",  label: "Bedroom",    color: "#4A90D9", icon: "🛏️" },
  { id: "kitchen",  label: "Kitchen",    color: "#E8913A", icon: "🍳" },
  { id: "bathroom", label: "Bathroom",   color: "#2ABFBF", icon: "🛁" },
  { id: "living",   label: "Living Room", color: "#6BBF59", icon: "🛋️" },
  { id: "office",   label: "Office",     color: "#8B6DB5", icon: "💼" },
  { id: "storage",  label: "Storage",    color: "#8E99A4", icon: "📦" },
  { id: "hallway",  label: "Hallway",    color: "#D4A76A", icon: "🚪" },
  { id: "terrace",  label: "Terrace",    color: "#68B584", icon: "🌿" },
  // 5.12 — first product "Anexă < 20 m²": annex room types (RO/EN/NL labels +
  // coming-soon stubs in features/design/annex/annexTypes.ts)
  { id: "gazebo",         label: "Gazebo",         color: "#9CB86B", icon: "⛱️" },
  { id: "summer-kitchen", label: "Summer Kitchen", color: "#D9774B", icon: "🔥" },
  { id: "sauna",          label: "Sauna",          color: "#B5835A", icon: "🧖" },
  { id: "workshop",       label: "Workshop",       color: "#7D8B6A", icon: "🛠️" },
  { id: "garden-office",  label: "Garden Office",  color: "#6D7FB5", icon: "🌳" },
  // 5.19 E1
  { id: "artist-studio",  label: "Artist Studio",  color: "#B5768F", icon: "🎨" },
  { id: "garden-lounge",  label: "Garden Lounge",  color: "#7FA98C", icon: "🪑" },
  // business (1 Jan 2027): a module with a serving hatch, staff inside, customers outside
  { id: "kiosk",          label: "Serving Kiosk",  color: "#C98A3B", icon: "☕" },
  // business: a small shop, customers step in
  { id: "small-shop",     label: "Small Shop",     color: "#4F8A8B", icon: "🛍️" },
  // business: barber, yoga, photo studio, pet grooming
  { id: "service-room",   label: "Salon or Studio", color: "#A8688A", icon: "💈" },
];

/** Row, column, module type and, only where the house needs it, the layout of that module. */
export type PresetCell = [row: number, col: number, moduleType: string, layoutPreset?: string];

/** Pre-built building layouts that place multiple modules at once */
export interface BuildingPreset {
  id: string;
  label: string;
  description: string;
  category: "house" | "studio" | "cabin" | "office" | "business" | "annex";
  /** Grid cells to fill. */
  cells: PresetCell[];
}

// 8.05: every template follows the placement principles
// (features/design/placement, checked in templates.test.ts). Row 0 is north.
export const BUILDING_PRESETS: BuildingPreset[] = [
  // ─── Houses ────────────────────────────────────────────
  {
    id: "house-compact",
    label: "Compact House",
    description: "1BR, 1BA — Perfect starter home",
    category: "house",
    cells: [
      [0, 0, "bathroom"], [0, 1, "bedroom"],
      [1, 0, "kitchen"],  [1, 1, "living"],
    ],
  },
  {
    // the bathroom is half a module, behind its own small hall, against the kitchen (Costin, 26 Dec 2026)
    id: "house-compact-hall",
    label: "Compact House, Bathroom with Hall",
    description: "1BR, 1BA — Small hall with a wardrobe before the bathroom, bathroom right next to the kitchen",
    category: "house",
    cells: [
      [0, 0, "bathroom", "half-hall"], [0, 1, "bedroom"],
      [1, 0, "kitchen"],               [1, 1, "living"],
    ],
  },
  {
    id: "house-family",
    label: "Family House",
    description: "3BR, 2BA + hallway — Comfortable family living",
    category: "house",
    cells: [
      [0, 0, "bedroom"],  [0, 1, "hallway"], [0, 2, "bedroom"],
      [1, 0, "bathroom"], [1, 1, "hallway"], [1, 2, "bedroom"],
      [2, 0, "kitchen"],  [2, 1, "living"],  [2, 2, "bathroom"],
    ],
  },
  {
    id: "house-lshape",
    label: "L-Shape Villa",
    description: "3BR, 1BA — Open plan L-layout with terrace",
    category: "house",
    cells: [
      [0, 0, "bedroom"],  [0, 1, "hallway"], [0, 2, "bedroom"],
      [1, 0, "bathroom"], [1, 1, "hallway"], [1, 2, "bedroom"],
      [2, 0, "kitchen"],  [2, 1, "living"],
                          [3, 1, "terrace"],
    ],
  },
  {
    // the L filled up to a square: the free corner goes to the living room (Costin, 26 Dec 2026)
    id: "house-square",
    label: "Square House",
    description: "3BR, 1BA — Large open living room and terrace",
    category: "house",
    cells: [
      [0, 0, "bedroom"],  [0, 1, "hallway"], [0, 2, "bedroom"],
      [1, 0, "bathroom"], [1, 1, "hallway"], [1, 2, "bedroom"],
      [2, 0, "kitchen"],  [2, 1, "living"],  [2, 2, "living"],
                          [3, 1, "terrace"],
    ],
  },
  // ─── Studios ───────────────────────────────────────────
  {
    id: "studio-mini",
    label: "Mini Studio",
    description: "1BR all-in-one — Tiny living",
    category: "studio",
    cells: [
      [0, 0, "living"], [0, 1, "bathroom"],
    ],
  },
  {
    id: "studio-artist",
    label: "Artist Studio",
    description: "Open plan with office — Work from home",
    category: "studio",
    cells: [
      [0, 0, "bathroom"], [0, 1, "office"],
      [1, 0, "living"],   [1, 1, "kitchen"],
    ],
  },
  {
    id: "studio-artist-hall",
    label: "Artist Studio, Bathroom with Hall",
    description: "Open plan with office — Small hall with coat hooks and a bench before the bathroom, bathroom right next to the kitchen",
    category: "studio",
    cells: [
      [0, 0, "office"], [0, 1, "bathroom", "half-hall-hooks"],
      [1, 0, "living"], [1, 1, "kitchen"],
    ],
  },
  {
    id: "studio-loft",
    label: "Loft Studio",
    description: "Open plan with bedroom — Modern urban living",
    category: "studio",
    cells: [
      [0, 0, "living"], [0, 1, "kitchen"], [0, 2, "bedroom"],
    ],
  },
  // ─── Cabins ────────────────────────────────────────────
  {
    id: "cabin-retreat",
    label: "Mountain Retreat",
    description: "1BR cabin with terrace — Weekend getaway",
    category: "cabin",
    cells: [
      [0, 0, "bedroom"],
      [1, 0, "living"],
      [2, 0, "terrace"],
    ],
  },
  {
    id: "cabin-glamping",
    label: "Glamping Pod",
    description: "Single module — Luxury camping",
    category: "cabin",
    cells: [
      [0, 0, "bedroom"],
    ],
  },
  {
    id: "cabin-lakehouse",
    label: "Lake House",
    description: "2BR with terrace — Waterside retreat",
    category: "cabin",
    cells: [
      [0, 0, "bedroom"], [0, 1, "bedroom"],
      [1, 0, "kitchen"], [1, 1, "living"],
      [2, 0, "terrace"], [2, 1, "terrace"],
    ],
  },
  // ─── Offices (3 modules) ───────────────────────────────
  {
    id: "office-hallway",
    label: "Two Offices and a Hallway",
    description: "Hallway with the entrance in the middle, a separate office on each side",
    category: "office",
    cells: [
      [0, 0, "office"], [0, 1, "hallway"], [0, 2, "office"],
    ],
  },
  {
    id: "office-practice",
    label: "Practice with Hallway and Bathroom",
    description: "Separate office, entrance hallway and bathroom, for receiving clients",
    category: "office",
    cells: [
      [0, 0, "office"], [0, 1, "hallway"],
                        [1, 1, "bathroom"],
    ],
  },
  {
    id: "office-meeting",
    label: "Office and Meeting, with Bathroom",
    description: "Work area and meeting table in one room, plus a bathroom",
    category: "office",
    cells: [
      [0, 0, "office"], [0, 1, "office"], [0, 2, "bathroom"],
    ],
  },
  {
    id: "office-kitchen",
    label: "Office with Kitchen",
    description: "Kitchen at the entrance, then the office and a bathroom",
    category: "office",
    cells: [
      [0, 0, "kitchen"], [0, 1, "office"], [0, 2, "bathroom"],
    ],
  },
  {
    id: "office-team",
    label: "Open Team Office, L-Shape",
    description: "One open space of three modules, each furnished differently",
    category: "office",
    cells: [
      [0, 0, "office"], [0, 1, "office"],
                        [1, 1, "office"],
    ],
  },
  // ─── Annexes that start from a ready model (annexTypes.ts `model`) ───
  {
    id: "garden-bathroom",
    label: "Garden Bathroom",
    description: "One module with a shower, a washbasin and a toilet, entered from the garden",
    category: "annex",
    cells: [
      [0, 0, "bathroom", "standard"],
    ],
  },
  {
    id: "carport",
    label: "Carport",
    description: "Two open modules under one flat roof, for one car",
    category: "annex",
    cells: [
      [0, 0, "gazebo", "carport"], [0, 1, "gazebo", "carport-rear"],
    ],
  },
  {
    id: "technical-room",
    label: "Technical Room",
    description: "One module for the hot water tank, the battery, the electrical panel and the laundry",
    category: "annex",
    cells: [
      [0, 0, "workshop", "technical"],
    ],
  },
  // ─── Business and events ───────────────────────────────
  {
    id: "takeaway-coffee",
    label: "Takeaway Coffee",
    description: "One module with a serving hatch, an espresso machine and a pastry case",
    category: "business",
    cells: [
      [0, 0, "kiosk", "takeaway-coffee"],
    ],
  },
  {
    id: "street-food",
    label: "Street Food",
    description: "One module with a serving hatch, a griddle, a fryer and an extractor hood",
    category: "business",
    cells: [
      [0, 0, "kiosk", "street-food"],
    ],
  },
  {
    id: "local-products",
    label: "Local Products Stand",
    description: "One module with a serving hatch, two shelves and a fridge",
    category: "business",
    cells: [
      [0, 0, "kiosk", "local-products"],
    ],
  },
  {
    id: "christmas-chalet",
    label: "Christmas Market Chalet",
    description: "One module with a serving hatch, hot drink urns and a gift shelf",
    category: "business",
    cells: [
      [0, 0, "kiosk", "christmas-chalet"],
    ],
  },
  {
    id: "ticket-booth",
    label: "Ticket Booth",
    description: "One module with a window under the hatch and two sales positions",
    category: "business",
    cells: [
      [0, 0, "kiosk", "ticket-booth"],
    ],
  },
  {
    id: "sales-office",
    label: "Sales Office for Developers",
    description: "Scale model and samples in one room, a table for clients in the other",
    category: "business",
    cells: [
      [0, 0, "office", "scale-model"], [0, 1, "office", "client-table"],
    ],
  },
  {
    id: "security-cabin",
    label: "Security Cabin",
    description: "One module with a desk facing the barrier, a coffee worktop and a key board",
    category: "business",
    cells: [
      [0, 0, "office", "security-post"],
    ],
  },
  {
    id: "site-office",
    label: "Site Office",
    description: "Plan table and workwear at the entrance, two desks in the other room",
    category: "business",
    cells: [
      [0, 0, "office", "site-desks"], [0, 1, "office", "plan-table"],
    ],
  },
  {
    id: "meeting-room",
    label: "Meeting Room and Coworking",
    description: "A meeting table for four in one room, two workplaces and coffee in the other",
    category: "business",
    cells: [
      [0, 0, "office", "meeting-four"], [0, 1, "office", "cowork-two"],
    ],
  },
  {
    id: "pop-up-shop",
    label: "Pop-up Shop",
    description: "One module with shelves, a counter, plinths and a window bench",
    category: "business",
    cells: [
      [0, 0, "small-shop", "pop-up-shop"],
    ],
  },
  {
    id: "flower-shop",
    label: "Flower Shop",
    description: "One module with a bouquet bench, flowers on steps and a sink",
    category: "business",
    cells: [
      [0, 0, "small-shop", "flower-shop"],
    ],
  },
  {
    id: "souvenir-press",
    label: "Souvenirs and Press",
    description: "One module with a magazine wall, shelves, a counter and postcard stands",
    category: "business",
    cells: [
      [0, 0, "small-shop", "souvenir-press"],
    ],
  },
  {
    id: "farm-shop",
    label: "Farm Gate Shop",
    description: "Crates of vegetables under a roof; fridge, jars and scales in the closed module",
    category: "business",
    cells: [
      [0, 0, "small-shop", "farm-fridge"], [0, 1, "small-shop", "farm-crates"],
    ],
  },
  {
    id: "tourist-info",
    label: "Tourist Information Point",
    description: "One module with a desk for one adviser, a wall of leaflets and a bench",
    category: "business",
    cells: [
      [0, 0, "office", "tourist-info"],
    ],
  },
  {
    id: "barber-shop",
    label: "Barber Shop and Salon",
    description: "Two barber chairs with mirrors; wash unit and waiting sofa in the second module",
    category: "business",
    cells: [
      [0, 0, "service-room", "barber-wash"], [0, 1, "service-room", "barber-chairs"],
    ],
  },
  {
    id: "massage-yoga",
    label: "Massage and Yoga Studio",
    description: "A massage room and a yoga room with two mats, with a door in between",
    category: "business",
    cells: [
      [0, 0, "service-room", "massage-room"], [0, 1, "service-room", "yoga-mats"],
    ],
  },
  {
    id: "photo-podcast-studio",
    label: "Photo and Podcast Studio",
    description: "A photo corner with a backdrop and lights, and a podcast room for two",
    category: "business",
    cells: [
      [0, 0, "service-room", "photo-set"], [0, 1, "service-room", "podcast-room"],
    ],
  },
  {
    id: "bike-repair",
    label: "Bicycle Repair Shop",
    description: "A small shop with a counter and a covered workshop, open at the front",
    category: "business",
    cells: [
      [0, 0, "small-shop", "bike-counter"], [0, 1, "small-shop", "bike-workshop"],
    ],
  },
  {
    id: "pet-grooming",
    label: "Pet Grooming Salon",
    description: "One module with a raised bath, a grooming table and shelves",
    category: "business",
    cells: [
      [0, 0, "service-room", "pet-grooming"],
    ],
  },
  {
    id: "ice-cream",
    label: "Ice Cream and Lemonade",
    description: "One module with a serving hatch, twelve flavours and lemonade",
    category: "business",
    cells: [
      [0, 0, "kiosk", "ice-cream"],
    ],
  },
  {
    id: "festival-bar",
    label: "Festival Bar",
    description: "One module open on two sides, with two beer taps and room for six kegs",
    category: "business",
    cells: [
      [0, 0, "kiosk", "festival-bar"],
    ],
  },
];

/** Templates by what the building is for: a glamping pod is a place to stay, but it is let to guests. */
export type PresetArea = "home" | "business";
export const presetAreas = (p: Pick<BuildingPreset, "id" | "category">): PresetArea[] =>
  p.id === "cabin-glamping" ? ["home", "business"] : p.category === "office" || p.category === "business" ? ["business"] : ["home"];

export const FINISH_LEVELS: FinishLevel[] = [
  { id: "basic",    label: "Basic",    pricePerModule: 6010, terraceCovered: 3600, terraceOpen: 1800 },
  { id: "standard", label: "Standard", pricePerModule: 9300, terraceCovered: 5600, terraceOpen: 2800 },
  { id: "premium",  label: "Premium",  pricePerModule: 12600, terraceCovered: 7600, terraceOpen: 3800 },
];

export const SHARED_WALL_DISCOUNT = 1500;    // €1,500 per shared wall
export const DESIGN_FEE_PERCENTAGE = 0.08;   // 8% design service fee
export const MODULE_EXTERIOR_SIZE = 3;       // 3m x 3m
export const MODULE_EXTERIOR_AREA = 9;       // 9m²
export const MODULE_INTERIOR_AREA = 6.25;    // 6.25m² usable (with 25cm default walls: 2.5m × 2.5m)
export const WALL_THICKNESS = 0.25;          // 25cm — standard exterior wall default
