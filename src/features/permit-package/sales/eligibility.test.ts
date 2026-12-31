import { describe, expect, it } from "vitest";
import type { ModuleConfig } from "@/features/design/store";
import { normalizeDossier } from "../dossier/types";
import { SAMPLE_MODULES } from "../sample";
import { sheetsFor } from "../projectData";
import { titleBlockFields } from "../titleBlock";
import { memoriuP2 } from "../memoriu";
import { packageLevel, p3SaleEligibility } from "./eligibilityP3";
import { BLOCK_UI, buildP2Inputs, p2Eligibility, projectNoFor } from "./eligibility";

const DOSSIER = normalizeDossier({
  fullName: "Ana Exemplu",
  siteAddress: "Str. Livezii nr. 12",
  locality: "com. Exemplu",
  county: "Ilfov",
  cadastralNo: "654321",
  rural: "yes",
  outsideProtected: "yes",
  otherAnnexesM2: 0,
});
const mod = (over: Partial<ModuleConfig> = {}) => ({ ...SAMPLE_MODULES[0], moduleType: "gazebo", layoutPreset: "picnic", ...over }) as ModuleConfig;

describe("P2 eligibility", () => {
  it("low one-module annex, rural, outside protected zone, complete dossier → ok", () => {
    expect(p2Eligibility([mod()], DOSSIER)).toEqual({ ok: true, reasons: [] });
  });

  it("blocks: not the low module", () => {
    expect(p2Eligibility([mod({ heightVariant: "medium" })], DOSSIER).reasons).toContain("not-low");
    expect(p2Eligibility([mod({ heightVariant: "standard" })], DOSSIER).ok).toBe(false);
  });

  it("blocks: a low annex whose use the law does not name goes to notification, on the page and at checkout", () => {
    const uses: [string, string][] = [["sauna", "cabin"], ["garden-office", "desk-wide"], ["workshop", "workbench"], ["gazebo", "lounge"]];
    for (const [moduleType, layoutPreset] of uses) {
      const m = [mod({ moduleType, layoutPreset })];
      expect(p2Eligibility(m, DOSSIER).reasons, moduleType).toEqual(["use"]);
      expect(packageLevel(m, DOSSIER), moduleType).toBe("P3");
      expect(p3SaleEligibility(m, { ...DOSSIER, p3: { intravilan: "yes", metropolitan: "no" } }).ok, moduleType).toBe(true);
    }
    const shed = [mod({ moduleType: "workshop", layoutPreset: "garden-shed" })];
    expect(p2Eligibility(shed, DOSSIER).ok).toBe(true);
    expect(packageLevel(shed, DOSSIER)).toBe("P2");
  });

  it("blocks: more than 20 m² cumulated (other annexes or 3 modules)", () => {
    expect(p2Eligibility([mod()], { ...DOSSIER, otherAnnexesM2: 12 }).reasons).toEqual(["area"]);
    expect(p2Eligibility([mod()], { ...DOSSIER, otherAnnexesM2: 11 }).ok).toBe(true);
    const three = [mod(), mod({ col: 1 }), mod({ col: 2 })];
    expect(p2Eligibility(three, DOSSIER).reasons).toContain("area");
  });

  it("blocks: urban and protected zone", () => {
    expect(p2Eligibility([mod()], { ...DOSSIER, rural: "no" }).reasons).toEqual(["urban"]);
    expect(p2Eligibility([mod()], { ...DOSSIER, outsideProtected: "no" }).reasons).toEqual(["protected"]);
  });

  it("blocks: concrete foundation, empty project, incomplete dossier", () => {
    expect(p2Eligibility([mod()], DOSSIER, "concrete").reasons).toEqual(["foundation"]);
    expect(p2Eligibility([], DOSSIER).reasons).toEqual(["no-modules"]);
    expect(p2Eligibility([mod()], { ...DOSSIER, cadastralNo: "" }).reasons).toEqual(["dossier-incomplete"]);
  });

  it("every reason has a RO / EN / NL message", () => {
    for (const t of Object.values(BLOCK_UI)) expect(t.ro && t.en && t.nl).toBeTruthy();
  });
});

describe("P2 inputs from the dossier", () => {
  const inp = buildP2Inputs([mod()], DOSSIER, { projectId: "3f9a1c2e-0000-4000-8000-000000000000", projectName: "Birou grădină", date: "2026-12-09" });

  it("project number from the project id", () => {
    expect(inp.project.projectNo).toBe("MCA-2026-3F9A1C");
    expect(projectNoFor("local-abc", "2027-01-02")).toBe("MCA-2027-LOCALA");
  });

  it("title block: beneficiary, site and cadastral number", () => {
    const f = titleBlockFields(inp, sheetsFor("P2")[0], 0, 6);
    expect(f.beneficiary).toBe("Ana Exemplu");
    expect(f.address).toBe("Str. Livezii nr. 12, com. Exemplu, jud. Ilfov, nr. cad. 654321");
    expect(f.projectTitle).toBe("Birou grădină");
  });

  it("memoriu carries the dossier data", () => {
    const t = memoriuP2(inp).flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets ?? [])]).join("\n");
    expect(t).toContain("Ana Exemplu");
    expect(t).toContain("Nr. cadastral: 654321");
  });
});
