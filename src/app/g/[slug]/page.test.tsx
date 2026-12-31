/** 31 Dec 2026: the page of one shared picture is in the visitor's language, stored ids included. */
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { NextIntlClientProvider, createFormatter, createTranslator } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import nl from "@/i18n/messages/nl.json";
import Page, { generateMetadata } from "./page";

const current = vi.hoisted(() => ({ messages: {} as Record<string, unknown>, locale: "ro" }));
vi.mock("next-intl/server", () => ({
  getTranslations: async (namespace?: string) => createTranslator({ ...current, namespace } as never),
  getFormatter: async () => createFormatter({ locale: current.locale, timeZone: "Europe/Bucharest" }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/", notFound: vi.fn() }));
vi.mock("@/features/auth/components/AuthNav", () => ({ AuthNav: () => null }));
vi.mock("@/features/shared/components/Footer", () => ({ default: () => null }));
vi.mock("@/shared/components/AiImageLabel", () => ({ default: () => null }));
vi.mock("@/features/gallery/service", () => ({
  getRenderBySlug: async (slug: string) => slug === "none" ? null : {
    id: "1", slug, promptExcerpt: "", engineId: "flux", roomType: "living", styleDirection: "scandinavian", finishLevel: null,
    moduleCount: 2, areaSqm: 17.25, showPrice: false, estimatedCostEur: null, imageUrl: null, thumbUrl: null,
    ratingSum: 0, ratingCount: 0, createdAt: "2026-12-30T10:00:00Z",
  },
  listRelatedRenders: async () => [],
  getGallerySettings: async () => ({ showPricesGlobally: false, showEstimatedCost: false, showRatingCounts: true }),
}));
afterEach(cleanup);

it.each([["ro", ro], ["nl", nl]] as const)("%s: no English left", async (locale, messages) => {
  Object.assign(current, { locale, messages });
  const params = Promise.resolve({ slug: "abc" });
  const { container } = render(<NextIntlClientProvider locale={locale} messages={messages as never}>{await Page({ params })}</NextIntlClientProvider>);
  container.querySelector("script")?.remove(); // JSON-LD for search engines
  const text = container.textContent!;
  expect(text).not.toMatch(/Gallery|Published|Similar|Want|Design|Room|Finish|living\b|galleryPage/);
  expect(text).toContain("17,25 m²");
  expect((await generateMetadata({ params })).title).toBe(messages.galleryPage.render.design.replace("{engine}", "flux"));
  expect((await generateMetadata({ params: Promise.resolve({ slug: "none" }) })).title).toBe(messages.galleryPage.render.notFound);
});
