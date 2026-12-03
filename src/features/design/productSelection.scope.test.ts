import { describe, it, expect, beforeEach } from "vitest";
import {
  setSelectedProducts,
  getSelectedProducts,
  hasPendingSelectedProducts,
  clearPendingSelectedProducts,
  SELECTED_PRODUCTS_KEY as KEY,
  SELECTED_PRODUCTS_PENDING_KEY as PENDING,
} from "./productSelection";
import { applyProjectSnapshot } from "./projectSnapshot";
import { switchProjectScope, startDraftProject, copyStoresToProject } from "./switchProject";
import { setProjectScope, DRAFT_SCOPE, DEMO_SCOPE } from "@/shared/lib/projectScope";

const one = (productId: string) => [{ productId, quantity: 1 }];
const ids = () => getSelectedProducts().map((s) => s.productId);
const edit = (id: string, projectId?: string) => setSelectedProducts(one(id), { projectId });

/** Data saved before per-project keys; `owner` was the open project */
function legacy(owner: string, pendingFor?: string) {
  localStorage.setItem("modulca-active-project", JSON.stringify({ id: owner }));
  localStorage.setItem(KEY, JSON.stringify(one("old")));
  if (pendingFor) localStorage.setItem(PENDING, JSON.stringify({ at: 1, projectId: pendingFor }));
}

beforeEach(() => {
  setProjectScope("reset");
  localStorage.clear();
});

describe("selected products per project", () => {
  it("never shows one project's products or pending edits in another", () => {
    switchProjectScope("a");
    edit("sofa", "a");
    switchProjectScope("b");
    expect(ids()).toEqual([]);
    expect(hasPendingSelectedProducts("b")).toBe(false);
    edit("lamp", "b");
    clearPendingSelectedProducts();
    switchProjectScope("a");
    expect(ids()).toEqual(["sofa"]);
    expect(hasPendingSelectedProducts("a")).toBe(true);
  });

  it("does not mark an untouched empty selection, so the cloud copy still loads", () => {
    switchProjectScope("a");
    expect(setSelectedProducts([], { projectId: "a" })).toBe(false);
    applyProjectSnapshot({ selectedProducts: one("cloud") }, { projectId: "a" });
    expect(ids()).toEqual(["cloud"]);
  });

  it("keeps unsaved local products over the cloud copy (BUG-ST06)", () => {
    switchProjectScope("a");
    edit("local", "a");
    applyProjectSnapshot({ selectedProducts: one("cloud") }, { projectId: "a" });
    expect(ids()).toEqual(["local"]);
  });

  it("gives old global data to its owner and demo only, without changing it", () => {
    legacy("owner");
    const before = localStorage.getItem(KEY);
    switchProjectScope("other");
    expect(ids()).toEqual([]);
    switchProjectScope(DEMO_SCOPE);
    expect(ids()).toEqual(["old"]);
    switchProjectScope("owner");
    expect(ids()).toEqual(["old"]);
    edit("new", "owner");
    expect(ids()).toEqual(["new"]);
    setSelectedProducts([], { projectId: "owner" });
    expect(ids()).toEqual([]);
    expect(localStorage.getItem(KEY)).toBe(before);
  });

  it("clears an old pending marker without bringing it back", () => {
    legacy("owner", "owner");
    switchProjectScope("owner");
    expect(hasPendingSelectedProducts("owner")).toBe(true);
    clearPendingSelectedProducts();
    expect(hasPendingSelectedProducts("owner")).toBe(false);
    expect(localStorage.getItem(PENDING)).not.toBeNull();
  });

  it("gives old unsaved edits to the project that made them", () => {
    legacy("owner", "edited");
    switchProjectScope("owner");
    expect(ids()).toEqual([]);
    switchProjectScope("edited");
    expect(ids()).toEqual(["old"]);
    expect(hasPendingSelectedProducts("edited")).toBe(true);
  });

  it("starts drafts empty and moves their products to the new project", () => {
    switchProjectScope("a");
    edit("sofa", "a");
    startDraftProject();
    expect(ids()).toEqual([]);
    edit("express");
    copyStoresToProject("new-id");
    expect(ids()).toEqual(["express"]);
    expect(hasPendingSelectedProducts("new-id")).toBe(true);
    expect(localStorage.getItem(`${KEY}:${DRAFT_SCOPE}`)).toBeNull();
    switchProjectScope("a");
    expect(ids()).toEqual(["sofa"]);
  });

  it("copies products when an open project is saved as a new one", () => {
    switchProjectScope(DEMO_SCOPE);
    edit("sofa", DEMO_SCOPE);
    copyStoresToProject("saved");
    clearPendingSelectedProducts(Date.now(), "saved");
    switchProjectScope("saved");
    expect(ids()).toEqual(["sofa"]);
    expect(hasPendingSelectedProducts("saved")).toBe(false);
  });
});
