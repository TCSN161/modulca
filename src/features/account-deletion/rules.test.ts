import { afterEach, describe, expect, it } from "vitest";
import { ACCOUNT_BLOCKED_TEXT, accountBlockedText, isBlockedCallback } from "./blockedText";
import { canStillCharge, classify, isPurgeEnabled, type DeletionFacts } from "./rules";

const now = new Date("2027-03-01T08:30:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
const facts = (over: Partial<DeletionFacts> = {}): DeletionFacts => ({
  deletedAt: daysAgo(31), requestedAt: daysAgo(31), bannedUntil: "2126-01-01T00:00:00Z", lastSignInAt: daysAgo(40), ...over,
});

describe("classify", () => {
  it("is due only after 30 full days", () => {
    expect(classify(facts(), now).state).toBe("due");
    expect(classify(facts({ deletedAt: daysAgo(30), requestedAt: daysAgo(30) }), now).state).toBe("due");
    expect(classify(facts({ deletedAt: daysAgo(29.9), requestedAt: daysAgo(29.9) }), now)).toMatchObject({ state: "waiting" });
  });

  it("cannot be brought forward by editing one of the two dates", () => {
    expect(classify(facts({ requestedAt: daysAgo(2) }), now).state).toBe("waiting");
    expect(classify(facts({ deletedAt: daysAgo(2) }), now).state).toBe("waiting");
  });

  it("does nothing once the request is withdrawn", () => {
    expect(classify(facts({ deletedAt: null }), now)).toEqual({ state: "none" });
  });

  it.each([
    ["old_request", { requestedAt: null }],
    ["not_blocked", { bannedUntil: null }],
    ["not_blocked", { bannedUntil: daysAgo(1) }],
    ["signed_in_after_request", { lastSignInAt: daysAgo(3) }],
    ["lookup_failed", { requestedAt: "not a date" }],
  ] as const)("asks for a person: %s", (reason, over) => {
    expect(classify(facts(over), now)).toEqual({ state: "review", reason });
  });
});

it("deletes only with the exact switch", () => {
  expect(isPurgeEnabled({})).toBe(false);
  expect(isPurgeEnabled({ ACCOUNT_PURGE_ENABLED: "0" })).toBe(false);
  expect(isPurgeEnabled({ ACCOUNT_PURGE_ENABLED: "true" })).toBe(false);
  expect(isPurgeEnabled({ ACCOUNT_PURGE_ENABLED: "1" })).toBe(true);
});

it("knows which subscriptions can still charge", () => {
  expect(["active", "trialing", "past_due", "unpaid", "paused", "incomplete"].every(canStillCharge)).toBe(true);
  expect(["canceled", "incomplete_expired"].some(canStillCharge)).toBe(false);
});

describe("message at sign-in", () => {
  afterEach(() => { document.documentElement.lang = ""; });

  it.each(["ro", "en", "nl"] as const)("follows the page language: %s", (lang) => {
    document.documentElement.lang = lang;
    expect(accountBlockedText()).toBe(ACCOUNT_BLOCKED_TEXT[lang]);
    expect(accountBlockedText()).toContain("privacy@modulca.eu");
  });

  it("recognises the refusal after Google sign-in, in the query or the hash", () => {
    expect(isBlockedCallback("?error=access_denied&error_code=user_banned", "")).toBe(true);
    expect(isBlockedCallback("", "#error=access_denied&error_description=User+is+banned")).toBe(true);
    expect(isBlockedCallback("?code=abc", "#access_token=x")).toBe(false);
  });
});
