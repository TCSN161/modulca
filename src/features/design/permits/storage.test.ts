import { describe, it, expect, beforeEach } from "vitest";
import {
  LEGACY_STORAGE_KEY,
  loadTrackerState,
  parseTrackerState,
  permitStorageKey,
  saveTrackerState,
} from "./storage";
import { CITY_CONTACTS } from "./cityContacts";

const step = { completed: true, docName: "CU.pdf", notes: "", completedDate: "2026-11-01" };

describe("permit tracker storage (PT-1)", () => {
  beforeEach(() => localStorage.clear());

  it("keys by project, draft without a project", () => {
    expect(permitStorageKey("p1")).toBe("modulca-permit-tracker-p1");
    expect(permitStorageKey(undefined)).toBe("modulca-permit-tracker-draft");
    expect(permitStorageKey("")).toBe("modulca-permit-tracker-draft");
  });

  it("keeps two projects apart", () => {
    saveTrackerState("a", { steps: { cu: step }, selectedCity: "Sibiu" });
    saveTrackerState("b", { steps: {}, selectedCity: "Iași" });
    expect(loadTrackerState("a").steps.cu?.completed).toBe(true);
    expect(loadTrackerState("b").steps.cu).toBeUndefined();
    expect(loadTrackerState("b").selectedCity).toBe("Iași");
  });

  it("moves the legacy global key into the first project once", () => {
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify({ steps: { cu: step }, selectedCity: "Brașov" }));
    const first = loadTrackerState("p1");
    expect(first.selectedCity).toBe("Brașov");
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem("modulca-permit-tracker-p1")).not.toBeNull();
    // a second project does not inherit it
    expect(loadTrackerState("p2").steps).toEqual({});
  });

  it("does not overwrite a project that already has data", () => {
    saveTrackerState("p1", { steps: {}, selectedCity: "Sibiu" });
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify({ steps: { cu: step }, selectedCity: "Brașov" }));
    expect(loadTrackerState("p1").selectedCity).toBe("Sibiu");
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).not.toBeNull();
  });

  it("reads the oldest bare-steps format and rejects junk", () => {
    expect(parseTrackerState(JSON.stringify({ cu: step }))?.steps.cu?.docName).toBe("CU.pdf");
    expect(parseTrackerState("not json")).toBeNull();
    expect(parseTrackerState("[1,2]")).toBeNull();
    expect(parseTrackerState(null)).toBeNull();
  });

  it("no city contact is marked verified until Chat 2 checks it", () => {
    expect(CITY_CONTACTS.length).toBeGreaterThan(0);
    expect(CITY_CONTACTS.every((c) => c.verified === false)).toBe(true);
  });
});
