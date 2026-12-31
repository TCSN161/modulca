/** 18 Dec 2026: AI picture galleries on the home page, the use pages and "Concepte". */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import CardPhotos from "./components/CardPhotos";
import LifeCard from "./components/LifeCard";
import UseCard from "./components/UseCard";
import UseGroups from "./components/UseGroups";
import { LIFE_GALLERIES, findGallery, gallerySize, lifeImagePath } from "./galleries";
import { OTHER_SIZES } from "./otherSizes";
import { likelyRoute } from "./packageLine";
import { findUse } from "./uses";

const LANGS = [["ro", ro], ["en", en], ["nl", nl]] as const;
const files = LIFE_GALLERIES.flatMap((g) => g.sets.flat().map((p) => lifeImagePath(g.slug, p.file)));
const show = (slug: string) => render(
  <NextIntlClientProvider locale="ro" messages={ro}><LifeCard gallery={findGallery(slug)!} /></NextIntlClientProvider>,
);

afterEach(cleanup);

describe("gallery data", () => {
  it("lists every picture file once, and no file is left over", () => {
    const onDisk = LIFE_GALLERIES.flatMap((g) => readdirSync(`public/images/life/${g.slug}`).map((f) => `/images/life/${g.slug}/${f}`));
    expect([...files].sort()).toEqual(onDisk.sort());
  });

  it("keeps the web copies under 200 KB and without metadata", () => {
    for (const f of files) {
      expect(statSync(`public${f}`).size, f).toBeLessThan(200_000);
      const head = readFileSync(`public${f}`).toString("latin1");
      expect(/EXIF[\s\S]{4}Exif|XMP [\s\S]{4}<|ICCP/.test(head), f).toBe(false);
    }
  });

  it("has texts for every gallery and scene in all languages", () => {
    for (const [lang, m] of LANGS) {
      for (const g of LIFE_GALLERIES) {
        expect(m.showcase.life.items, lang).toHaveProperty(g.slug);
        for (const p of g.sets.flat()) expect(m.showcase.life.scenes, lang).toHaveProperty(p.scene);
      }
    }
  });

  it("counts the covered terrace as a module", () => {
    expect(LIFE_GALLERIES.map((g) => [g.slug, g.cells.length, gallerySize(g).areaM2])).toEqual([
      ["gazebo", 1, 9], ["summer-kitchen", 1, 9], ["garden-storage", 1, 9],
      ["office-terrace", 2, 17.25], ["garden-office", 1, 9], ["craft-workshop", 1, 9], ["music-room", 1, 9], ["library", 1, 9], ["playroom", 1, 9],
      ["sauna", 2, 17.25], ["guest-room", 2, 17.25], ["lounge", 2, 17.25], ["art-studio", 2, 17.25], ["home-gym", 2, 17.25],
      ["two-terrace", 3, 25.5], ["kitchen-dining-storage", 3, 25.5], ["three-terrace", 4, 33.75], ["lounge-kitchen-terrace", 4, 33.06], ["l-house", 5, 41.31],
    ]);
  });

  it("is 'no formalities' only for the uses the law names, in the low version, and only the house has no package", () => {
    const named = ["gazebo", "summer-kitchen", "garden-storage"];
    for (const g of LIFE_GALLERIES) {
      if (named.includes(g.slug)) {
        for (const [lang, m] of LANGS) expect((m.showcase.life.items as Record<string, { text: string }>)[g.slug].text, lang).toMatch(/2[.,]5 m/);
      } else if (g.use) expect(likelyRoute(findUse(g.use)!), g.slug).toBe(g.slug === "guest-room" ? "ac" : "notification");
      else expect(g.slug).toBe("l-house");
    }
  });
});

describe("gallery card", () => {
  it("loads one picture, then the next one on request, always with the AI label", () => {
    const { container } = show("l-house");
    const badge = ro.showcase.life.badge;
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.getByText(badge)).toBeTruthy();
    expect(container.querySelector("img")!.alt).toContain(badge);
    expect(container.textContent).not.toContain(ro.showcase.concept.badge);
    expect(screen.getByText(/1 \/ 14$/)).toBeTruthy();

    fireEvent.click(screen.getByLabelText(ro.showcase.life.next));
    expect(screen.getByText(/2 \/ 14$/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowLeft" });
    fireEvent.click(screen.getByLabelText(ro.showcase.life.prev));
    expect(screen.getByText(/14 \/ 14$/)).toBeTruthy();
    expect(screen.getByText(badge)).toBeTruthy();
  });

  it("swipes, and the second angle has its own button", () => {
    show("l-house");
    const frame = screen.getByRole("group").firstElementChild!;
    fireEvent.touchStart(frame, { touches: [{ clientX: 300, clientY: 100 }] });
    fireEvent.touchEnd(frame, { changedTouches: [{ clientX: 200, clientY: 110 }] });
    expect(screen.getByText(/2 \/ 14$/)).toBeTruthy();
    const second = screen.getByRole("button", { name: "Unghiul 2" });
    fireEvent.click(second);
    expect(second.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/11 \/ 14$/)).toBeTruthy();
  });

  it("says the pergola is not included and calls the L house a small house", () => {
    expect(show("garden-office").container.textContent).toContain("Pergola din grădină nu e inclusă");
    cleanup();
    show("l-house");
    expect(screen.getByTestId("package-life-l-house").textContent).toBe("Casă mică: la cerere, de regulă autorizație");
  });

  it("home page: a large card only for a build without a small card, the L house under five modules", () => {
    render(<NextIntlClientProvider locale="ro" messages={ro}><UseGroups /></NextIntlClientProvider>);
    const panels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(panels.map((p) => within(p).queryAllByTestId(/^life-/).map((x) => x.dataset.testid))).toEqual([
      ["life-garden-office"], [], [], [], ["life-l-house"],
    ]);
    const tabs = screen.getAllByRole("tab");
    expect(tabs[4].textContent).toBe("5 module1 exemplu");
    expect(panels[4].textContent).toContain("8,5 × 5,75 m · 41,31 m²");
  });

  it("a covered terrace counts as a module: the name says the same number as the size line", () => {
    for (const { showcase: s } of [ro, en, nl]) for (const g of LIFE_GALLERIES) {
      expect(s.life.items[g.slug as keyof typeof s.life.items].name, g.slug).toMatch(new RegExp(`: ${g.cells.length} modul`));
    }
  });
});

describe("other sizes", () => {
  it("shows every other size once in each group, smallest first, with a picture we have", () => {
    for (const [group, pics] of Object.entries(OTHER_SIZES)) {
      const sizes = pics.map((p) => findGallery(p.slug)!.cells.length);
      expect(sizes, group).toEqual([1, 2, 3, 4, 5].filter((n) => n !== Number(group)));
      for (const p of pics) expect(findGallery(p.slug)!.sets.flat(), group).toContainEqual({ file: p.file, scene: p.scene });
    }
  });

  it("carries the AI label and opens the group of that size", () => {
    render(<NextIntlClientProvider locale="ro" messages={ro}><UseGroups /></NextIntlClientProvider>);
    const cards = within(screen.getByTestId("other-sizes-1")).getAllByRole("button");
    expect(cards).toHaveLength(4);
    for (const c of cards) expect(c.textContent).toContain(ro.showcase.life.badge);
    fireEvent.click(within(cards[1]).getByText("Vezi exemplele cu 3 module →"));
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((x) => x.getAttribute("aria-selected"))).toEqual(["false", "false", "true", "false", "false"]);
    expect(document.activeElement).toBe(tabs[2]);
  });
});

describe("list card", () => {
  const card = (slug: string) => render(
    <NextIntlClientProvider locale="ro" messages={ro}><UseCard use={findUse(slug)!} /></NextIntlClientProvider>,
  ).container;
  const ai = ro.render.aiImage;
  const concept = ro.showcase.concept.badge;

  it("starts with the everyday scene, the concept render is second, each with its own label", () => {
    const el = card("gazebo");
    expect(el.querySelectorAll("img")).toHaveLength(1);
    expect(screen.getByText(ai)).toBeTruthy();
    expect(screen.getByTestId("dots").children).toHaveLength(6);
    fireEvent.click(screen.getByLabelText(ro.showcase.life.next));
    expect(screen.getByText(concept)).toBeTruthy();
    expect(screen.queryByText(ai)).toBeNull();
    fireEvent.click(screen.getByLabelText(ro.showcase.life.next));
    expect(screen.getByText(ai)).toBeTruthy();
  });

  it("changes by itself only while the mouse is on it", () => {
    vi.useFakeTimers();
    const el = card("gazebo");
    const box = screen.getByTestId("dots").parentElement!;
    act(() => { vi.advanceTimersByTime(10_000); });
    expect(el.querySelectorAll("img")).toHaveLength(1);
    fireEvent.pointerEnter(box, { pointerType: "mouse" });
    act(() => { vi.advanceTimersByTime(2_000); });
    expect(screen.getByText(concept)).toBeTruthy();
    // waits for the picture on screen to load before the next one
    act(() => { vi.advanceTimersByTime(10_000); });
    expect(screen.getByText(concept)).toBeTruthy();
    vi.useRealTimers();
  });

  it("a model with one picture has no arrows", () => {
    const slide = { src: "/images/uses/music-room.jpg", alt: concept, badge: concept };
    render(<CardPhotos slides={[slide]} href="/uses/music-room" labels={{ prev: ro.showcase.life.prev, next: ro.showcase.life.next }} priority={false} />);
    expect(screen.getByText(concept)).toBeTruthy();
    expect(screen.queryByLabelText(ro.showcase.life.next)).toBeNull();
  });
});
