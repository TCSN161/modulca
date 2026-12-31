import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";

const h = vi.hoisted(() => ({ quote: vi.fn(), lead: vi.fn() }));
vi.mock("next/navigation", () => ({ useParams: () => ({ id: "guest" }), usePathname: () => "/project/guest/finalize", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../sales/client", () => ({ fetchQuote: () => h.quote() }));
vi.mock("@/features/leads/client", () => ({ sendLead: (l: unknown) => h.lead(l), sendSubscribe: vi.fn() }));

import P2PackageEntry from "./P2PackageEntry";
import { useDesignStore } from "@/features/design/store";
import { projectSummarySchema } from "@/features/leads/schema";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";

const show = () => render(<NextIntlClientProvider locale="ro" messages={ro}><P2PackageEntry /></NextIntlClientProvider>);
const place = (moduleType: string, heightVariant?: HeightVariant) => {
  useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType }], 0);
  useDesignStore.getState().updateModuleConfig(0, 0, { heightVariant });
};
const text = (el: HTMLElement) => (el.textContent ?? "").replace(/\u00a0/g, " ");

describe("annex file on the Finalize step while sales are off", () => {
  beforeEach(() => {
    localStorage.clear();
    h.quote.mockReset().mockResolvedValue({ enabled: false });
    h.lead.mockReset().mockResolvedValue("ok");
    useDesignStore.setState(useDesignStore.getInitialState(), true);
  });

  it("shows the route and the price in plain words, no internal code, and says it is not on sale", async () => {
    place("gazebo", "sunk");
    show();
    const card = await screen.findByTestId("annex-file");
    expect(text(card)).toContain("Fără formalități");
    expect(text(screen.getByTestId("annex-file-price"))).toBe("dosar 149 €");
    expect(text(card)).toContain("nu este încă în vânzare");
    expect(text(card)).not.toMatch(/\bP[1-5]\b/);
  });

  it("the request goes only on Send and carries the file and the price the person saw", async () => {
    place("summer-kitchen", "medium");
    show();
    fireEvent.click(await screen.findByTestId("annex-file-request"));
    expect(h.lead).not.toHaveBeenCalled();
    expect(text(screen.getByTestId("quote-summary"))).toContain("Cu notificare, dosar 790 €, cu semnături estimate");
    fireEvent.change(screen.getByLabelText("Nume"), { target: { value: "Test" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "test@example.com" } });
    fireEvent.submit(screen.getByText("Trimite cererea").closest("form")!);
    await waitFor(() => expect(h.lead).toHaveBeenCalledTimes(1));
    const lead = h.lead.mock.calls[0][0];
    expect(lead.kind).toBe("quote");
    expect(projectSummarySchema.parse(lead.project).file).toEqual({ route: "notification", eur: 790 });
  });

  it("nothing for a house; the quote failing still shows the price of an annex", async () => {
    place("bedroom");
    const first = show();
    await waitFor(() => expect(h.quote).toHaveBeenCalled());
    expect(screen.queryByTestId("annex-file")).toBeNull();
    first.unmount();
    h.quote.mockRejectedValue(new Error("offline"));
    place("sauna", "medium");
    show();
    expect(await screen.findByTestId("annex-file")).toBeTruthy();
  });
});
