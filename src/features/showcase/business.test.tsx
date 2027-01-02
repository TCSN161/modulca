/** 31 Dec 2026: business concepts (serving hatch, tourism, companies, home). "AI" or "3D rendering" label on every picture, texts in RO / EN / NL, no price, no promise on permits. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { checkPermitRoute } from "@/features/design/permits/route";
import { askTextGroup, BUSINESS_USES, businessImagePath, businessSize, isModelPicture, type BusinessUse } from "./business";
import BusinessSection, { ConceptJumps } from "./components/BusinessCard";
import BusinessUsePage from "./components/BusinessUsePage";
import { findUse } from "./uses";

const LANGS = [["ro", ro], ["en", en], ["nl", nl]] as const;
const files = BUSINESS_USES.flatMap((b) => b.pictures.map((p) => businessImagePath(b.slug, p)));

/** The permit text a page must show: its own group's, and "ask the town hall" where that fits better. */
function permitText({ group, askPermit }: BusinessUse, b: typeof ro.showcase.business): string {
  if (!group) return b.permit;
  if (askPermit) return b[askTextGroup(group)].ask;
  return b[group as Exclude<typeof group, "home">].permit;
}

afterEach(cleanup);

describe("business concepts", () => {
  it("lists every picture file once; web copies are small and carry no metadata", () => {
    const onDisk = readdirSync("public/images/business").flatMap((d) => readdirSync(`public/images/business/${d}`).map((f) => `/images/business/${d}/${f}`));
    expect([...files].sort()).toEqual(onDisk.sort());
    for (const f of files) {
      expect(statSync(`public${f}`).size, f).toBeLessThan(200_000);
      expect(/EXIF[\s\S]{4}Exif|XMP [\s\S]{4}<|ICCP/.test(readFileSync(`public${f}`).toString("latin1")), f).toBe(false);
    }
  });

  it("does not share an address with an annex", () => {
    for (const b of BUSINESS_USES) expect(findUse(b.slug), b.slug).toBeUndefined();
  });

  it("the permit text agrees with our rules: commercial use needs a permit", () => {
    expect(checkPermitRoute({ kind: "annex", commercialUse: true }).route).toBe("ac");
  });

  it.each(LANGS)("%s: short unique meta texts, no prices", (_, m) => {
    const items = Object.values(m.showcase.business.items);
    expect(Object.keys(m.showcase.business.items)).toEqual(BUSINESS_USES.map((b) => b.slug));
    expect(new Set(items.map((i) => i.metaTitle)).size).toBe(items.length);
    for (const i of items) {
      expect(i.metaTitle.length, i.metaTitle).toBeLessThanOrEqual(60);
      expect(i.metaDescription.length, i.metaDescription).toBeLessThanOrEqual(160);
    }
    expect(JSON.stringify(m.showcase.business)).not.toMatch(/€|\bEUR\b|\blei\b|\bRON\b/);
  });

  it.each(LANGS)("%s: every page shows the right picture label, the permit note and contact; only a concept with a template opens as a project", (locale, messages) => {
    for (const use of BUSINESS_USES) {
      const { container } = render(<NextIntlClientProvider locale={locale} messages={messages}><BusinessUsePage use={use} /></NextIntlClientProvider>);
      const s = messages.showcase;
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(s.business.items[use.slug as keyof typeof s.business.items].name);
      const label = (i: number) => (isModelPicture(use.pictures[i]) ? s.business.model.badge : s.life.badge);
      expect(screen.getByText(label(0))).toBeTruthy();
      fireEvent.click(screen.getAllByLabelText(s.life.next)[0]);
      expect(screen.getByText(label(1))).toBeTruthy();
      if (use.pictures.every(isModelPicture)) {
        expect(container.textContent).toContain(s.business.model.caption);
        expect(container.textContent).not.toContain(s.life.badge);
      }
      expect(container.textContent).toContain(permitText(use, s.business));
      expect(container.textContent?.includes(s.business.base)).toBe(!use.group);
      expect(container.querySelector("a[href^='/contact?about=']")).toBeTruthy();
      expect(!!container.querySelector(`a[href='/project/new?use=${use.slug}']`)).toBe(!!use.template);
      expect(container.textContent?.includes(s.business.reuse.limits)).toBe(use.group !== "home");
      expect(container.textContent).not.toMatch(/showcase\.|business\./);
      cleanup();
    }
  }, 20_000); // renders all 55 pages

  it.each(LANGS)("%s: the reception has two variants, each with its own button", (locale, messages) => {
    const use = BUSINESS_USES.find((b) => b.slug === "campsite-reception")!;
    const item = messages.showcase.business.items["campsite-reception"];
    render(<NextIntlClientProvider locale={locale} messages={messages}><BusinessUsePage use={use} /></NextIntlClientProvider>);
    expect(screen.getByRole("button", { name: item.setOpen }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: item.setGlazed }));
    expect(screen.getByRole("button", { name: item.setGlazed }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(new RegExp(`${messages.showcase.life.scenes["day-glazed"]} · 6 / 10`))).toBeTruthy();
  });

  it("two modules share one wall, as on every other page", () => {
    expect(businessSize({})).toMatchObject({ widthM: 3, areaM2: 9, insideM2: 6.25 });
    expect(businessSize({ modules: 2 })).toMatchObject({ widthM: 5.75, areaM2: 17.25, insideM2: null });
    expect(businessSize({ modules: 3 })).toMatchObject({ widthM: 8.5, areaM2: 25.5, insideM2: null });
    expect(businessSize({ open: true }).insideM2).toBeNull();
  });

  it("every group of the Concepts page has a link at the top, in the same order", () => {
    const { container } = render(<NextIntlClientProvider locale="ro" messages={ro}><ConceptJumps /><BusinessSection /></NextIntlClientProvider>);
    const links = [...container.querySelectorAll("nav a")].map((a) => a.getAttribute("href"));
    // the annexes stand above this section, on the page itself
    expect(links.shift()).toBe("#annexes");
    expect(links).toEqual([...container.querySelectorAll("section")].map((s) => `#${s.id}`));
  });

  it("the section has one labelled card per concept", () => {
    render(<NextIntlClientProvider locale="ro" messages={ro}><BusinessSection /></NextIntlClientProvider>);
    expect(screen.getAllByRole("article")).toHaveLength(BUSINESS_USES.length);
    const models = BUSINESS_USES.filter((b) => isModelPicture(b.pictures[0])).length;
    expect(screen.getAllByText(ro.render.aiImage)).toHaveLength(BUSINESS_USES.length - models);
    expect(screen.getAllByText(ro.showcase.business.model.short)).toHaveLength(models);
  });
});
