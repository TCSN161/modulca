import { describe, it, expect } from "vitest";
import { planLocks, decideChoose, nextSwapAt, rankProjects, isPlanLimitsEnforced, type LockableProject } from "./locks";

const NOW = new Date("2026-12-03T12:00:00Z");
const d = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

function p(id: string, updatedDaysAgo: number, over: Partial<LockableProject> = {}): LockableProject {
  return { id, updated_at: d(updatedDaysAgo), locked_at: null, active_pick_at: null, deleted_at: null, ...over };
}

describe("rankProjects", () => {
  it("chosen first (newest pick first), then most recently updated", () => {
    const r = rankProjects([p("a", 1), p("b", 5, { active_pick_at: d(2) }), p("c", 0), p("d", 9, { active_pick_at: d(1) })]);
    expect(r.map((x) => x.id)).toEqual(["d", "b", "c", "a"]);
  });
});

describe("planLocks", () => {
  it("first downgrade: most recently updated stay active", () => {
    const plan = planLocks([p("a", 3), p("b", 1), p("c", 2), p("d", 10)], 2, 10);
    expect(plan.lock.sort()).toEqual(["a", "d"]);
    expect(plan.unlock).toEqual([]);
  });

  it("honours the user's pre-selection", () => {
    const plan = planLocks([p("a", 3, { active_pick_at: d(0) }), p("b", 1), p("c", 2)], 1, 10);
    expect(plan.lock.sort()).toEqual(["b", "c"]);
  });

  it("unlimited unlocks everything", () => {
    const plan = planLocks([p("a", 1, { locked_at: d(1) }), p("b", 1)], -1, 2);
    expect(plan).toEqual({ lock: [], unlock: ["a"] });
  });

  it("upgrade fills slots with locked projects", () => {
    const plan = planLocks([p("a", 1), p("b", 2, { locked_at: d(1) }), p("c", 3, { locked_at: d(1) })], 10, 2);
    expect(plan.unlock.sort()).toEqual(["b", "c"]);
  });

  it("same limit: a freed slot is NOT auto-filled", () => {
    const plan = planLocks([p("a", 1), p("b", 2, { locked_at: d(1) })], 2, 2);
    expect(plan).toEqual({ lock: [], unlock: [] });
  });

  it("idempotent when already consistent", () => {
    const plan = planLocks([p("a", 1), p("b", 2), p("c", 3, { locked_at: d(1) })], 2, 2);
    expect(plan).toEqual({ lock: [], unlock: [] });
  });

  it("ignores soft-deleted projects", () => {
    const plan = planLocks([p("a", 1, { deleted_at: d(0) }), p("b", 2), p("c", 3)], 2, null);
    expect(plan).toEqual({ lock: [], unlock: [] });
  });

  it("first application (prevMax null) fills and locks", () => {
    const plan = planLocks([p("a", 1, { locked_at: d(1) }), p("b", 2), p("c", 3)], 2, null);
    expect(plan.lock).toEqual(["c"]);
    expect(plan.unlock).toEqual(["a"]);
  });
});

describe("decideChoose", () => {
  const locked = [p("a", 1), p("b", 2), p("c", 3, { locked_at: d(1) })];

  it("rejects too many / unknown / empty", () => {
    expect(decideChoose({ projects: locked, chosenIds: ["a", "b", "c"], maxProjects: 2, enforced: true, lastSwapAt: null })).toMatchObject({ ok: false, code: "too_many" });
    expect(decideChoose({ projects: locked, chosenIds: ["zz"], maxProjects: 2, enforced: true, lastSwapAt: null })).toMatchObject({ ok: false, code: "unknown_project" });
    expect(decideChoose({ projects: locked, chosenIds: [], maxProjects: 2, enforced: true, lastSwapAt: null })).toMatchObject({ ok: false, code: "empty" });
  });

  it("swap is allowed once per 30 days", () => {
    const ok = decideChoose({ projects: locked, chosenIds: ["a", "c"], maxProjects: 2, enforced: true, lastSwapAt: null, now: NOW });
    expect(ok).toEqual({ ok: true, lock: ["b"], unlock: ["c"], pick: ["a", "c"], swap: true });
    const blocked = decideChoose({ projects: locked, chosenIds: ["a", "c"], maxProjects: 2, enforced: true, lastSwapAt: d(10), now: NOW });
    expect(blocked).toMatchObject({ ok: false, status: 429, code: "cooldown" });
    const later = decideChoose({ projects: locked, chosenIds: ["a", "c"], maxProjects: 2, enforced: true, lastSwapAt: d(31), now: NOW });
    expect(later).toMatchObject({ ok: true, swap: true });
  });

  it("unlocking into a free slot is not a swap", () => {
    const projects = [p("a", 1), p("b", 2, { locked_at: d(1) }), p("c", 3, { locked_at: d(1) })];
    const r = decideChoose({ projects, chosenIds: ["a", "b"], maxProjects: 2, enforced: true, lastSwapAt: d(1), now: NOW });
    expect(r).toEqual({ ok: true, lock: [], unlock: ["b"], pick: ["a", "b"], swap: false });
  });

  it("within the limit only stores the choice", () => {
    const r = decideChoose({ projects: [p("a", 1), p("b", 2)], chosenIds: ["b"], maxProjects: 10, enforced: true, lastSwapAt: null });
    expect(r).toEqual({ ok: true, lock: [], unlock: [], pick: ["b"], swap: false });
  });

  it("not enforced: never locks", () => {
    const r = decideChoose({ projects: locked, chosenIds: ["a"], maxProjects: 2, enforced: false, lastSwapAt: null });
    expect(r).toEqual({ ok: true, lock: [], unlock: [], pick: ["a"], swap: false });
  });
});

describe("nextSwapAt / flag", () => {
  it("cooldown end", () => {
    expect(nextSwapAt(null, NOW)).toBeNull();
    expect(nextSwapAt(d(40), NOW)).toBeNull();
    expect(nextSwapAt(d(10), NOW)).toBe(new Date(NOW.getTime() + 20 * 86_400_000).toISOString());
  });
  it("PLAN_LIMITS_ENFORCE off by default", () => {
    expect(isPlanLimitsEnforced({})).toBe(false);
    expect(isPlanLimitsEnforced({ PLAN_LIMITS_ENFORCE: "1" })).toBe(true);
  });
});
