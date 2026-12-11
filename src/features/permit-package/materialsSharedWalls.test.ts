/**
 * 5.34 — material list on the shared-wall model. The snapshot was taken on
 * the single-module code BEFORE the change: one module must not move.
 */
import { describe, expect, it } from "vitest";
import { materialList } from "./materials";
import { buildProjectData } from "./projectData";
import { SAMPLE_MODULES, SAMPLE_P2, SAMPLE_P2_SUNK, SAMPLE_SUNK_MODULES } from "./sample";

const opts = { projectNo: "MCA-T", projectTitle: "t", date: "2026-12-11" };
const single = (foundation?: "pads" | "screw-piles" | "concrete", electrical = true) =>
  materialList(SAMPLE_MODULES, buildProjectData(SAMPLE_MODULES, { ...opts, foundation, electrical }), { feederM: 20 });

describe("5.34 materials — single module unchanged", () => {
  it("pads", () => expect(single("pads")).toMatchSnapshot());
  it("screw piles, no electrical", () => expect(single("screw-piles", false)).toMatchSnapshot());
  it("concrete raft", () => expect(single("concrete")).toMatchSnapshot());
  it("sample P2 and sunk", () => {
    expect(materialList(SAMPLE_MODULES, SAMPLE_P2.project)).toMatchSnapshot();
    expect(materialList(SAMPLE_SUNK_MODULES, SAMPLE_P2_SUNK.project)).toMatchSnapshot();
  });
});

