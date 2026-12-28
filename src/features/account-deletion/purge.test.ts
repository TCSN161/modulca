// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
import { countStates, runAccountPurge, type SubscriptionLister } from "./purge";

const now = new Date("2027-03-01T08:30:00Z");
const old = new Date(now.getTime() - 40 * 86_400_000).toISOString();

type Row = { id: string; email: string; deleted_at: string | null; stripe_customer_id: string | null };
let rows: Row[];
let users: Record<string, Record<string, unknown>>;
let storage: Record<string, string[]>;
let gallery: Record<string, string[]>;
/** Everything that would change data, in order. */
let writes: string[];
let fail: string | null;
let restoredMeanwhile: boolean;

function db() {
  return {
    auth: {
      admin: {
        getUserById: async (id: string) => (users[id] ? { data: { user: users[id] }, error: null } : { data: { user: null }, error: { message: "not found" } }),
        deleteUser: async (id: string) => {
          if (fail === "account") return { error: { message: "account down" } };
          writes.push(`account ${id}`);
          return { error: null };
        },
      },
    },
    storage: {
      from: (bucket: string) => ({
        list: async (folder: string, o: { limit: number; offset: number }) => {
          const names = new Map<string, string | null>();
          for (const p of storage[bucket] ?? []) {
            if (!p.startsWith(`${folder}/`)) continue;
            const [head, ...rest] = p.slice(folder.length + 1).split("/");
            names.set(head, rest.length ? null : p);
          }
          return { data: [...names].slice(o.offset, o.offset + o.limit).map(([name, id]) => ({ name, id })), error: null };
        },
        remove: async (paths: string[]) => {
          if (fail === "files") return { error: { message: "storage down" } };
          writes.push(`files ${bucket} ${paths.length}`);
          storage[bucket] = (storage[bucket] ?? []).filter((p) => !paths.includes(p));
          return { error: null };
        },
      }),
    },
    from: (table: string) => ({
      select: () => ({
        not: () => ({ order: () => ({ limit: async () => ({ data: rows, error: null }) }) }),
        eq: (_c: string, id: string) =>
          Object.assign(Promise.resolve({ data: (gallery[id] ?? []).map((slug) => ({ slug })), error: null }), {
            maybeSingle: async () => ({ data: { deleted_at: restoredMeanwhile ? null : rows.find((r) => r.id === id)?.deleted_at }, error: null }),
          }),
      }),
      delete: () => ({ eq: async (_c: string, id: string) => { writes.push(`rows ${table} ${id}`); return { error: null }; } }),
    }),
  };
}

const stripeWith = (...statuses: string[]) =>
  ({ subscriptions: { list: async () => ({ data: statuses.map((status) => ({ status })) }) } }) as unknown as SubscriptionLister;
const run = (execute: boolean, stripe: SubscriptionLister | null = null) => runAccountPurge(db(), { now, execute, stripe });

function account(id: string, over: Partial<Row> = {}, user: Record<string, unknown> = {}) {
  rows.push({ id, email: `${id}@example.com`, deleted_at: old, stripe_customer_id: null, ...over });
  users[id] = { app_metadata: { deletion_requested_at: old }, banned_until: "2126-01-01T00:00:00Z", last_sign_in_at: null, ...user };
}

beforeEach(() => {
  rows = [];
  users = {};
  storage = { "project-renders": [], "renders-public": [] };
  gallery = {};
  writes = [];
  fail = null;
  restoredMeanwhile = false;
});

describe("runAccountPurge", () => {
  it("only reports while the switch is off", async () => {
    account("ana");
    storage["project-renders"] = ["ana/p1/a.jpg", "ana/p1/b.jpg", "ana/p2/c.jpg"];
    gallery.ana = ["g1"];
    const r = await run(false);
    expect(r.mode).toBe("report-only");
    expect(r.accounts).toEqual([expect.objectContaining({ email: "a***@example.com", state: "due", files: 3, galleryRenders: 1 })]);
    expect(writes).toEqual([]);
  });

  it("erases the files first and the account last, and leaves other people's files alone", async () => {
    account("ana");
    storage["project-renders"] = ["ana/p1/a.jpg", "ana/p2/c.jpg", "ana2/p1/x.jpg"];
    gallery.ana = ["g1"];
    const r = await run(true);
    expect(countStates(r)).toEqual({ erased: 1 });
    expect(writes).toEqual([
      "files project-renders 2", "files renders-public 2", "rows public_renders ana", "rows render_logs ana", "account ana",
    ]);
    expect(storage["project-renders"]).toEqual(["ana2/p1/x.jpg"]);
  });

  it("never touches orders, billing data or invoices", async () => {
    account("ana");
    await run(true);
    expect(writes.join()).not.toMatch(/package_|invoice/);
  });

  it("finds every file when a folder has more than one page", async () => {
    account("ana");
    storage["project-renders"] = Array.from({ length: 250 }, (_, i) => `ana/p1/${i}.jpg`);
    expect((await run(true)).accounts[0].files).toBe(250);
    expect(storage["project-renders"]).toEqual([]);
  });

  it("keeps the account when the files cannot be removed", async () => {
    account("ana");
    storage["project-renders"] = ["ana/p1/a.jpg"];
    fail = "files";
    expect((await run(true)).accounts[0]).toMatchObject({ state: "failed", error: "remove files: storage down" });
    expect(writes).toEqual([]);
  });

  it("reports a failed account deletion and goes on with the next account", async () => {
    account("ana");
    account("bob", { deleted_at: new Date(now.getTime() - 86_400_000).toISOString() });
    fail = "account";
    expect(countStates(await run(true))).toEqual({ failed: 1, waiting: 1 });
  });

  it("stops when the account was restored during the run", async () => {
    account("ana");
    restoredMeanwhile = true;
    expect((await run(true)).accounts[0].state).toBe("review");
    expect(writes).toEqual([]);
  });

  it("leaves unclear accounts for a person", async () => {
    account("before", {}, { app_metadata: {} });
    account("back", {}, { last_sign_in_at: now.toISOString() });
    account("open", {}, { banned_until: undefined });
    rows.push({ id: "ghost", email: "ghost@example.com", deleted_at: old, stripe_customer_id: null });
    const r = await run(true);
    expect(r.accounts.map((a) => a.reason)).toEqual(["old_request", "signed_in_after_request", "not_blocked", "lookup_failed"]);
    expect(writes).toEqual([]);
  });

  it("does not erase while a subscription can still charge or cannot be checked", async () => {
    account("ana", { stripe_customer_id: "cus_1" });
    expect((await run(true, stripeWith("canceled", "past_due"))).accounts[0].reason).toBe("subscription_active");
    expect((await run(true, null)).accounts[0].reason).toBe("subscription_unknown");
    const down = { subscriptions: { list: async () => { throw new Error("x"); } } } as unknown as SubscriptionLister;
    expect((await run(true, down)).accounts[0].reason).toBe("subscription_unknown");
    expect(writes).toEqual([]);
    expect((await run(true, stripeWith("canceled"))).accounts[0].state).toBe("erased");
  });

  it("erases at most 10 accounts per run; the rest stay due", async () => {
    for (let i = 0; i < 12; i++) account(`u${i}`);
    expect(countStates(await run(true))).toEqual({ erased: 10, due: 2 });
  });
});
