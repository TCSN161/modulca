/**
 * AI picture galleries on the public site (Costin, 18 Dec 2026).
 *
 * One line = one picture. To remove a picture, delete its line; to add one, put
 * the file in public/images/life/<slug>/<file>.webp (1100 to 1400 px wide, under
 * 200 KB, no metadata) and add a line. `scene` is the short caption and the alt
 * text: showcase.life.scenes.<scene> in src/i18n/messages. The first line of a
 * gallery is the picture on the card; the others load when the visitor opens them.
 *
 * These pictures are AI generated and always carry the AI label. The Blender
 * renders of uses.ts carry "Randare concept". Shown together (usePhotos.ts),
 * the label changes with the picture.
 */
import { builtAreaM2, rowLength } from "@/features/design/sharedWalls";

export interface LifePicture { file: string; scene: string }

export interface LifeGallery {
  slug: string;
  /** Grid cells of the modules. A covered terrace is one of our modules, so it counts (USE_CASES does the same). */
  cells: { row: number; col: number }[];
  /** The use with the same build: its package line, and the /uses page that shows this gallery. Left out = small house. */
  use?: string;
  /** One set per camera angle. */
  sets: LifePicture[][];
}

const row = (n: number) => Array.from({ length: n }, (_, col) => ({ row: 0, col }));

export const LIFE_GALLERIES: LifeGallery[] = [
  {
    slug: "gazebo", use: "gazebo", cells: row(1),
    sets: [[
      { file: "family", scene: "family" },
      { file: "evening", scene: "evening" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "summer-kitchen", use: "summer-kitchen", cells: row(1),
    sets: [[
      { file: "barbecue", scene: "barbecue" },
      { file: "morning", scene: "morning" },
      { file: "evening", scene: "evening" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "garden-storage", use: "garden-storage", cells: row(1),
    sets: [[
      { file: "day", scene: "day" },
      { file: "flowers", scene: "flowers" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    // The office with its covered terrace, as in uses.ts. First of the two office galleries: its first picture is on the card.
    slug: "office-terrace", use: "garden-office", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "garden-office", use: "garden-office", cells: row(1),
    sets: [[
      { file: "life-dogs", scene: "dogs" },
      { file: "life-friends", scene: "evening" },
      { file: "life-autumn", scene: "autumn" },
      { file: "life-snowman", scene: "winter" },
      { file: "people", scene: "friends" },
      { file: "natural", scene: "day" },
      { file: "modern", scene: "day" },
      { file: "family", scene: "day" },
      { file: "evening", scene: "evening" },
      { file: "night", scene: "night" },
      { file: "spring", scene: "spring" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "rain", scene: "rain" },
      { file: "fog", scene: "fog" },
    ]],
  },
  {
    slug: "craft-workshop", use: "craft-workshop", cells: row(1),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "music-room", use: "music-room", cells: row(1),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "library", use: "library", cells: row(1),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "playroom", use: "playroom", cells: row(1),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "sauna", use: "sauna", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "guest-room", use: "guest-room", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "lounge", use: "lounge", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "art-studio", use: "art-studio", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "home-gym", use: "home-gym", cells: row(2),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "two-terrace", use: "office-bath-terrace", cells: row(3),
    sets: [[
      { file: "day", scene: "day" },
      { file: "evening", scene: "evening" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "kitchen-dining-storage", use: "kitchen-dining-storage", cells: row(3),
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
    ]],
  },
  {
    slug: "three-terrace", use: "office-gym-bath", cells: row(4),
    sets: [[
      { file: "day", scene: "day" },
      { file: "evening", scene: "evening" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    slug: "lounge-kitchen-terrace", use: "lounge-kitchen-terrace", cells: [...row(2), { row: 1, col: 0 }, { row: 1, col: 1 }],
    sets: [[
      { file: "day", scene: "day" },
      { file: "autumn", scene: "autumn" },
      { file: "winter", scene: "winter" },
      { file: "dark", scene: "dark" },
    ]],
  },
  {
    // Three modules at the back, the covered terrace and one module in front.
    slug: "l-house", cells: [...row(3), { row: 1, col: 1 }, { row: 1, col: 2 }],
    sets: [
      [
        { file: "a-day", scene: "friends" },
        { file: "a-sunset", scene: "sunset" },
        { file: "a-balloons", scene: "balloons" },
        { file: "a-morning", scene: "morning" },
        { file: "a-evening", scene: "evening" },
        { file: "a-night", scene: "night" },
        { file: "a-winter", scene: "winter" },
        { file: "a-autumn", scene: "autumn" },
        { file: "a-spring", scene: "spring" },
        { file: "a-fog", scene: "fog" },
      ],
      [
        { file: "b-sunset", scene: "sunset" },
        { file: "b-evening", scene: "evening" },
        { file: "b-night", scene: "night" },
        { file: "b-autumn", scene: "autumn" },
      ],
    ],
  },
];

export const lifeImagePath = (slug: string, file: string) => `/images/life/${slug}/${file}.webp`;

export const findGallery = (slug: string) => LIFE_GALLERIES.find((g) => g.slug === slug);

/** Galleries by number of modules, covered terrace included. */
export const galleriesOfSize = (modules: number) => LIFE_GALLERIES.filter((g) => g.cells.length === modules);

export const galleriesOfUse = (use: string) => LIFE_GALLERIES.filter((g) => g.use === use);

export function gallerySize({ cells }: Pick<LifeGallery, "cells">) {
  const span = (k: "row" | "col") => Math.max(...cells.map((c) => c[k])) + 1;
  return { widthM: rowLength(span("col")), depthM: rowLength(span("row")), areaM2: builtAreaM2(cells) };
}
