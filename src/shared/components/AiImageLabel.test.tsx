import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { presentationT } from "@/features/presentation/i18n";
import GalleryCard from "@/features/gallery/components/GalleryCard";
import RendersSlide from "@/features/presentation/components/slides/RendersSlide";
import CoverSlide from "@/features/presentation/components/slides/CoverSlide";

const LABEL = { ro: "Imagine generată cu AI", en: "AI-generated image", nl: "AI-gegenereerde afbeelding" } as const;
const MESSAGES = { ro, en, nl };
const LOCALES = ["ro", "en", "nl"] as const;
/** The gallery card is a server component: it reads its texts through next-intl/server. */
let locale: (typeof LOCALES)[number] = "ro";
vi.mock("next-intl/server", () => ({
  getTranslations: async (namespace: string) =>
    createTranslator({ locale, messages: MESSAGES[locale], namespace: namespace as never }),
}));
const picture = { id: "r1", imageUrl: "data:image/png;base64,AA==", label: "Kitchen" };
const template = { id: "minimal", label: "Minimal", bg: "#ffffff", text: "#111111", accent: "#1d6b6b" };

const label = () => screen.queryByTestId("ai-image-label")?.textContent;
afterEach(cleanup);

describe("AI pictures carry a visible label", () => {
  it.each(LOCALES)("%s: gallery card", async (l) => {
    locale = l;
    const card = { slug: "a", thumbUrl: "/a.webp", engineId: "flux", ratingCount: 0, ratingSum: 0 } as never;
    render(<NextIntlClientProvider locale={l} messages={MESSAGES[l]}>{await GalleryCard({ render: card, showPrice: false })}</NextIntlClientProvider>);
    expect(label()).toBe(LABEL[l]);
  });

  it.each(LOCALES)("%s: presentation, renders slide and cover", (l) => {
    const ctx = { template, t: presentationT(l), savedRenders: [picture], coverRenderIndex: 0, setCoverRenderIndex: () => {}, projectName: "P", clientName: "", moduleCount: 1, totalAreaSqm: 9, styleName: "S", finishName: "F" } as never as Parameters<typeof CoverSlide>[0];
    render(<RendersSlide {...ctx} slideNumber={2} renders={[picture]} />);
    expect(label()).toBe(LABEL[l]);
    cleanup();
    render(<CoverSlide {...ctx} />);
    expect(label()).toBe(LABEL[l]);
    cleanup();
    render(<CoverSlide {...ctx} savedRenders={[]} />);
    expect(label()).toBeUndefined();
  });
});
