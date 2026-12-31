/** 31 Dec 2026: "page not found", error screens and the new-password page speak the visitor's language; every project step has its own title. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider, createTranslator } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import NotFound from "./not-found";
import PageError from "./error";
import UpdatePasswordPage from "./(auth)/update-password/page";

const LANGS = [["ro", ro], ["en", en], ["nl", nl]] as const;
const current = vi.hoisted(() => ({ messages: {} as Record<string, unknown>, locale: "ro" }));
vi.mock("next-intl/server", () => ({
  getTranslations: async (namespace?: string) => createTranslator({ ...current, namespace } as never),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

const show = (locale: string, messages: object, page: React.ReactNode) =>
  render(<NextIntlClientProvider locale={locale} messages={messages as never}>{page}</NextIntlClientProvider>).container;

afterEach(cleanup);

describe("system pages", () => {
  it.each(LANGS)("%s: page not found is translated, sends to our pages and claims no built projects", async (locale, messages) => {
    Object.assign(current, { locale, messages });
    const el = show(locale, messages, await NotFound());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(messages.system.notFound.title);
    expect(el.textContent).not.toMatch(/system\.|Real modular|case stud/i);
    expect([...el.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(expect.arrayContaining(["/", "/portfolio", "/pricing", "/faq", "/contact"]));
  });

  it("the error screen and the new-password page have no English left in Romanian and Dutch", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [locale, messages] of [["ro", ro], ["nl", nl]] as const) {
      const text = show(locale, messages, <><PageError error={new Error("x")} reset={() => {}} /><UpdatePasswordPage /></>).textContent!;
      expect(text, locale).not.toMatch(/\b(the|your|password|again|try|Back|Sign)\b/);
      cleanup();
    }
    vi.restoreAllMocks();
  });

  it("every project step sets its own title", () => {
    const dir = "src/app/(app)/project/[id]";
    const steps = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(steps.length).toBeGreaterThan(14);
    for (const s of steps) {
      const code = ["page.tsx", "layout.tsx"].map((f) => `${dir}/${s}/${f}`).filter(existsSync).map((f) => readFileSync(f, "utf8")).join("\n");
      const key = /generateMetadata = pageTitle\("([\w.]+)"\)/.exec(code)?.[1];
      expect(key, s).toBeTruthy();
      for (const [lang, m] of LANGS) expect(key!.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], m), `${lang} ${key}`).toBeTypeOf("string");
    }
  });
});
