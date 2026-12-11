/**
 * 5.33e regression rule: a single module draws EXACTLY as before the shared
 * walls (2.75 m pitch). Every sheet tree of a set of one-module packages is
 * rendered to SVG markup and hashed; the hashes in
 * `singleModuleFingerprint.json` were taken before the 5.33e change.
 * FINGERPRINT_WRITE=1 rewrites the file (only on purpose, after a deliberate
 * single-module drawing change).
 */
// @vitest-environment node
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { buildProjectData } from "../projectData";
import { SAMPLE_MODULES, SAMPLE_P2, SAMPLE_P2_SUNK, SAMPLE_SUNK_MODULES } from "../sample";
import { sampleOrder } from "../samples/sampleInputs";
import { drawingSheets } from "../pdf/DrawingSet";
import type { FoundationVariant, PackageInputs, PackageLevel } from "../types";
import { Axonometry } from "./axonometry";
import { downpipeCount, facadeWidth, openings, sectionCut, setScale, supports } from "./geometry";

const FILE = join(__dirname, "singleModuleFingerprint.json");
const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

function variant(level: PackageLevel, modules: ModuleConfig[], foundation: FoundationVariant): { inp: PackageInputs; modules: ModuleConfig[] } {
  return {
    inp: { ...SAMPLE_P2, level, project: buildProjectData(modules, { projectNo: "FP", projectTitle: "FP", foundation, date: "2026-12-11" }) },
    modules,
  };
}

const one = (walls: Record<WallSide, string>, h = "low", extra: Partial<ModuleConfig> = {}) =>
  [{ ...SAMPLE_MODULES[0], wallConfigs: walls, heightVariant: h, ...extra } as ModuleConfig];

const CASES: Record<string, { inp: PackageInputs; modules: ModuleConfig[] }> = {
  p2: { inp: SAMPLE_P2, modules: SAMPLE_MODULES },
  p2Sunk: { inp: SAMPLE_P2_SUNK, modules: SAMPLE_SUNK_MODULES },
  p0: sampleOrder("P0"),
  p3: sampleOrder("P3"),
  p4: sampleOrder("P4"),
  p3Piles: variant("P3", one({ north: "window", south: "door", east: "solid", west: "window-high" }, "medium"), "screw-piles"),
  p4DoorNorth: variant("P4", one({ north: "door", south: "window", east: "door", west: "solid" }, "standard"), "pads"),
  p2Offset: variant("P2", one({ north: "solid", south: "door", east: "window", west: "door" }, "low", { row: 3, col: -2 } as Partial<ModuleConfig>), "concrete"),
};

function fingerprints(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const [name, { inp, modules }] of Object.entries(CASES)) {
    const f: Record<string, string> = {};
    for (const s of drawingSheets(inp, modules)) {
      f[s.info.number] = hash(`${s.info.scale}|${s.tree ? renderToStaticMarkup(<svg>{s.tree}</svg>) : ""}`);
    }
    for (const view of ["se", "nw"] as const) {
      f[`axo-${view}`] = hash(renderToStaticMarkup(<svg><Axonometry modules={modules} project={inp.project} view={view} x={0} y={0} w={120} h={90} /></svg>));
    }
    const sides: WallSide[] = ["north", "east", "south", "west"];
    f.geometry = hash(JSON.stringify({
      scale: [setScale(inp.project, "P2"), setScale(inp.project, inp.level)],
      supports: ["pads", "screw-piles", "concrete"].map((v) => supports(modules, v as FoundationVariant)),
      openings: sides.map((s) => openings(modules, s, inp.project)),
      widths: sides.map((s) => facadeWidth(modules, s)),
      cut: sectionCut(modules),
      pipes: downpipeCount(modules),
    }));
    out[name] = f;
  }
  return out;
}

describe("5.33e single-module drawings unchanged", () => {
  it("every sheet and the geometry match the pre-5.33e fingerprints", () => {
    const now = fingerprints();
    if (process.env.FINGERPRINT_WRITE) writeFileSync(FILE, JSON.stringify(now, null, 2) + "\n");
    const before = JSON.parse(readFileSync(FILE, "utf8"));
    expect(now).toEqual(before);
  });
});
