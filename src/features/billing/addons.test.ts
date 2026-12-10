import { describe, expect, it } from "vitest";
import { ADDONS, addonMetadata, getAddon, lookupKey, tierAccess } from "./addons";
import { PACKAGE_KIND } from "@/features/permit-package/sales/orders";
import { ANNEX_ADDONS } from "@/features/design/annex/annexAddons";

describe("add-on catalogue (4.08)", () => {
  it("has unique ids and no price-like fields (repo is public)", () => {
    const ids = ADDONS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of ADDONS) {
      for (const k of Object.keys(a)) expect(k).not.toMatch(/price|amount|cents|eur/i);
    }
  });

  it("is consistent: a Stripe flow only when something is charged", () => {
    for (const a of ADDONS) {
      if (a.billing === "none") expect(a.stripe).toBeNull();
      if (a.billing === "quote") expect(a.stripe).toBe("invoice");
      if (a.billing === "one-off") expect(a.stripe).toBe("checkout-payment");
      if (a.kind === "credits") expect(a.scope).toBe("account");
      if (a.kind === "doc-package") expect(a.scope).toBe("project");
      for (const up of a.upgradeCreditFrom ?? []) expect(getAddon(up)?.kind).toBe("doc-package");
    }
  });

  it("E1 construction options are not sold by ModulCA, and their ids do not clash", () => {
    const e1 = getAddon("e1-build-options")!;
    expect(e1.billing).toBe("none");
    expect(e1.stripe).toBeNull();
    for (const x of ANNEX_ADDONS) expect(getAddon(x.id)).toBeUndefined();
  });

  it("P2 keeps the 5.24 groups", () => {
    expect(getAddon("pkg-p2")?.variants).toEqual(["A", "B", "C"]);
  });
});

describe("tierAccess", () => {
  const p2 = getAddon("pkg-p2")!;
  it("package: free pays, paying Premium+ gets the discount, promo Premium pays", () => {
    expect(tierAccess(p2, "free", false)).toBe("pay");
    expect(tierAccess(p2, "premium", true)).toBe("discount");
    expect(tierAccess(p2, "constructor", true)).toBe("discount");
    expect(tierAccess(p2, "premium", false)).toBe("pay");
  });
  it("P0 and build options are included for everyone", () => {
    expect(tierAccess(getAddon("pkg-p0")!, "guest_free", false)).toBe("included");
    expect(tierAccess(getAddon("e1-build-options")!, "guest_free", false)).toBe("included");
  });
  it("quotes, unlocks and availability", () => {
    expect(tierAccess(getAddon("pkg-p5")!, "architect", true)).toBe("quote");
    expect(tierAccess(getAddon("unlock-pdf-book")!, "free", false)).toBe("pay");
    expect(tierAccess(getAddon("unlock-pdf-book")!, "premium", false)).toBe("included");
    expect(tierAccess(getAddon("unlock-dwg-export")!, "free", false)).toBe("unavailable");
    expect(tierAccess(getAddon("unlock-dwg-export")!, "architect", true)).toBe("included");
    expect(tierAccess(getAddon("credits-ai-render")!, "constructor", true)).toBe("included");
  });
});

describe("lookupKey", () => {
  it("builds keys and refuses add-ons without a Price", () => {
    expect(lookupKey("pkg-p1")).toBe("addon_pkg-p1_eur");
    expect(lookupKey("pkg-p2", "EUR", "B")).toBe("addon_pkg-p2_B_eur");
    expect(() => lookupKey("pkg-p2")).toThrow(/variant/);
    expect(() => lookupKey("pkg-p2", "eur", "D")).toThrow(/no variant/);
    expect(() => lookupKey("pkg-p0")).toThrow(/no Stripe Price/);
    expect(() => lookupKey("pkg-p5")).toThrow(/no Stripe Price/);
    expect(() => lookupKey("nope")).toThrow(/unknown/);
  });
});

describe("addonMetadata", () => {
  it("packages keep the 5.24 webhook kind, others are 'addon'", () => {
    const m = addonMetadata({ addonId: "pkg-p2", orderId: "o1", projectId: "p1", variant: "B", discount: "premium" });
    expect(m).toEqual({ kind: PACKAGE_KIND, addonId: "pkg-p2", orderId: "o1", projectId: "p1", variant: "B", discount: "premium" });
    const c = addonMetadata({ addonId: "credits-ai-render", orderId: "o2", userId: "u", projectId: "ignored" });
    expect(c.kind).toBe("addon");
    expect(c.projectId).toBeUndefined();
  });
  it("refuses a per-project add-on without a project and values over Stripe limits", () => {
    expect(() => addonMetadata({ addonId: "pkg-p1", orderId: "o" })).toThrow(/projectId/);
    expect(() => addonMetadata({ addonId: "pkg-p1", orderId: "x".repeat(501), projectId: "p" })).toThrow(/limits/);
  });
});
