// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import ro from "@/i18n/messages/ro.json";
import WhyModules from "./components/WhyModules";

afterEach(cleanup);

describe.each([["ro", ro], ["en", en], ["nl", nl]] as const)("why timber modules, %s", (locale, messages) => {
  it("compares both ways and says where the container is better", () => {
    render(<NextIntlClientProvider locale={locale} messages={messages}><WhyModules /></NextIntlClientProvider>);
    const { why } = messages.showcase;
    const rows = within(screen.getByTestId("container-compare")).getAllByRole("listitem");
    expect(rows).toHaveLength(Object.keys(why.rows).length);
    const winners = rows.map((r) => within(r).getByRole("img").parentElement!.textContent!.replace(" ✓", ""));
    expect(winners.filter((w) => w === why.compare.container)).toHaveLength(2);
    expect(winners.filter((w) => w === why.compare.module)).toHaveLength(5);
    expect(screen.getByText(why.compare.when)).toBeTruthy();
  });

  it("shows that a module does not only come ready-made", () => {
    render(<NextIntlClientProvider locale={locale} messages={messages}><WhyModules /></NextIntlClientProvider>);
    const { build } = messages.showcase.why;
    const ways = within(screen.getByTestId("build-ways")).getAllByRole("listitem").map((li) => li.textContent);
    expect(ways).toEqual([build.whole, build.panels, build.site].map((w) => w.title + w.text));
    expect(messages.showcase.faq.ways.a).toMatch(/la fața locului|on site|ter plaatse/);
  });

  it("modules can be added, taken away, moved or stored, with the conditions next to it", () => {
    render(<NextIntlClientProvider locale={locale} messages={messages}><WhyModules /></NextIntlClientProvider>);
    const { life } = messages.showcase.why;
    const steps = within(screen.getByTestId("module-life")).getAllByRole("listitem").map((li) => li.textContent);
    expect(steps).toEqual([life.start, life.add, life.change, life.move].map((s) => s.title + s.text));
    expect(screen.getByText(life.limits)).toBeTruthy();
    expect(life.limits).toMatch(/Nu avem încă un modul construit|do not have a built module yet|nog geen gebouwde module/);
    expect(messages.showcase.business.reuse.limits).toMatch(/Nu avem încă un modul construit|do not have a built module yet|nog geen gebouwde module/);
  });

  it("says that no module is built or checked yet", () => {
    expect(messages.showcase.why.compare.note).toMatch(/nu au fost verificate|no engineer has checked|nog niet door een ingenieur/);
  });
});
