import { describe, expect, it } from "vitest";
import { DOSSIER_FIELD_UI } from "./i18n";
import { dossierToInputs, EMPTY_DOSSIER, fullSiteAddress, isDossierComplete, missingFields, normalizeDossier, REQUIRED_FIELDS } from "./types";

const FULL = normalizeDossier({
  fullName: "  Ana Exemplu ",
  siteAddress: "Str. Livezii nr. 12",
  locality: "com. Exemplu",
  county: "Ilfov",
  cadastralNo: "123456",
  rural: "yes",
  outsideProtected: "yes",
  otherAnnexesM2: "4,5",
});

describe("P2 dossier", () => {
  it("normalizes untrusted input and trims", () => {
    expect(FULL.fullName).toBe("Ana Exemplu");
    expect(FULL.otherAnnexesM2).toBe(4.5);
    expect(normalizeDossier({ rural: "maybe", otherAnnexesM2: -3 }).rural).toBe("");
    expect(normalizeDossier({ otherAnnexesM2: -3 }).otherAnnexesM2).toBeNull();
    expect(normalizeDossier(null)).toEqual({ ...EMPTY_DOSSIER });
  });

  it("asks no CNP / ID / domicile (P2 minimisation)", () => {
    const keys = Object.keys(normalizeDossier({ cnp: "1", idDocument: "x", domicile: "y" }));
    expect(keys).not.toContain("cnp");
    expect(keys).not.toContain("idDocument");
    expect(keys).not.toContain("domicile");
  });

  it("lists the missing required fields; land book is optional", () => {
    expect(missingFields(EMPTY_DOSSIER)).toEqual(REQUIRED_FIELDS);
    expect(isDossierComplete(FULL)).toBe(true);
    expect(missingFields({ ...FULL, otherAnnexesM2: 0 })).toEqual([]);
    expect(missingFields({ ...FULL, otherAnnexesM2: null })).toEqual(["otherAnnexesM2"]);
  });

  it("maps to package inputs A and B", () => {
    const { client, site } = dossierToInputs(FULL);
    expect(client.plotAddress).toBe("Str. Livezii nr. 12, com. Exemplu, jud. Ilfov");
    expect(client.cadastralNo).toBe("123456");
    expect(client.cnp).toBeUndefined();
    expect(site.rural).toBe("yes");
    expect(site.protectedArea).toBe("no");
    expect(site.otherAnnexesM2).toBe(4.5);
    expect(site.nextToHouse).toBe("unknown");
    expect(dossierToInputs({ ...FULL, outsideProtected: "no" }).site.protectedArea).toBe("yes");
    expect(fullSiteAddress({ ...FULL, county: "jud. Cluj" })).toMatch(/, jud\. Cluj$/);
  });

  it("has RO / EN / NL labels for every field", () => {
    for (const f of [...REQUIRED_FIELDS, "landBookNo" as const]) {
      const l = DOSSIER_FIELD_UI[f].label;
      expect(l.ro && l.en && l.nl).toBeTruthy();
    }
  });
});
