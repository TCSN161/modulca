import { describe, it, expect } from "vitest";
import { generateGrid, getCellCorners, createCellCornersFn } from "./utils/grid";
import { parseLandSnapshot, landToProjectData, landFromProjectData, type LandSnapshot } from "./persistence";

const LAT = 44.4268;
const LNG = 26.1025;
const north = (m: number) => LAT + m / 111320;
const east = (m: number) => LNG + m / (111320 * Math.cos((LAT * Math.PI) / 180));
/** 7 m wide, 10 m deep: 4 rows, the top one only partly inside */
const polygon = [
  { lat: north(0), lng: east(0) },
  { lat: north(0), lng: east(7) },
  { lat: north(10), lng: east(7) },
  { lat: north(10), lng: east(0) },
];

const meanLat = (corners: [number, number][]) => corners.reduce((s, c) => s + c[0], 0) / corners.length;

describe("grid orientation", () => {
  const { cells, center } = generateGrid(polygon, 0);

  it("numbers rows from north to south", () => {
    const lat = (row: number) => meanLat(getCellCorners(polygon, row, 0, center, 0));
    expect(lat(0)).toBeGreaterThan(lat(1));
    expect(lat(1)).toBeGreaterThan(lat(2));
    expect(createCellCornersFn(polygon, center, 0)(0, 0)).toEqual(getCellCorners(polygon, 0, 0, center, 0));
  });

  it("keeps grid lines anchored at the south edge, as before", () => {
    const lastRow = Math.max(...cells.map((c) => c.row));
    const southEdge = Math.min(...getCellCorners(polygon, lastRow, 0, center, 0).map((c) => c[0]));
    expect(southEdge).toBeCloseTo(north(0), 8);
  });

  const old = {
    polygon,
    gridRotation: 0,
    // old numbering: row 0 = south
    gridCells: [
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 2, col: 0, moduleType: "kitchen" },
    ],
  };

  it("renumbers an old saved grid once, rooms staying in place", () => {
    const first = parseLandSnapshot(old);
    expect(first.northPivot).toBe(3);
    expect(first.gridCells!.map((c) => [c.row, c.moduleType])).toEqual([[3, "bedroom"], [1, "kitchen"]]);

    const saved = landToProjectData(first as LandSnapshot) as unknown as Record<string, unknown>;
    expect(landFromProjectData(saved)).toMatchObject({ gridCells: first.gridCells, northPivot: 3 });
  });

  it("leaves grids without a map outline unchanged (templates, wizard)", () => {
    const parsed = parseLandSnapshot({ polygon: [], gridCells: old.gridCells });
    expect(parsed.gridCells).toEqual(old.gridCells);
    expect(parsed.northPivot).toBeUndefined();
  });
});
