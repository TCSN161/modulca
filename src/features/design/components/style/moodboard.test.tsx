// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/i18n/messages/en.json";
import { useDesignStore, type MoodboardPin } from "../../store";
import { foldersOf, linkProblem } from "./boardImages";
import Moodboard from "./Moodboard";

const pin = (id: string, folder?: string): MoodboardPin => ({ id, imageUrl: `https://example.com/${id}.jpg`, label: id, source: "url", ...(folder ? { folder } : {}) });
const pins = () => useDesignStore.getState().moodboardPins;
const show = () => render(<NextIntlClientProvider locale="en" messages={en}><Moodboard /></NextIntlClientProvider>);
const pictures = () => within(screen.getByTestId("board-pictures")).getAllByRole("listitem");

beforeEach(() => useDesignStore.setState({ moodboardPins: [pin("a"), pin("b", "Terrace"), pin("c", "Terrace")], styleDirection: null }));
afterEach(cleanup);

describe("inspiration board", () => {
  it("filters by folder and moves a picture to another one", () => {
    show();
    expect(pictures()).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Move to folder: a"), { target: { value: "Terrace" } });
    expect(foldersOf(pins())).toEqual(["Terrace"]);
    fireEvent.click(screen.getByRole("button", { name: "Terrace (3)" }));
    expect(pictures()).toHaveLength(3);
  });

  it("creates a folder and shows it empty until the first picture", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "+ New folder" }));
    fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: " Colours " } });
    fireEvent.click(screen.getByRole("button", { name: "Save folder" }));
    expect(screen.getByRole("button", { name: "Colours (0)" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(en.style.emptyFolder)).toBeTruthy();
  });

  it("keeps the pictures when a folder is renamed or removed", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Terrace (2)" }));
    fireEvent.click(screen.getByRole("button", { name: "Rename folder" }));
    fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: "Garden" } });
    fireEvent.click(screen.getByRole("button", { name: "Save folder" }));
    expect(foldersOf(pins())).toEqual(["Garden"]);
    fireEvent.click(screen.getByRole("button", { name: en.style.removeFolder }));
    expect(foldersOf(pins())).toEqual([]);
    expect(pins()).toHaveLength(3);
  });

  it("puts a removed picture back in its place", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Remove picture: b" }));
    expect(pins().map((p) => p.id)).toEqual(["a", "c"]);
    fireEvent.click(screen.getByRole("button", { name: en.style.undoRemove }));
    expect(pins().map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("explains a Pinterest page link instead of adding a broken picture", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Paste URL" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Paste URL" }), { target: { value: "https://ro.pinterest.com/pin/123/" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText(en.style.problem_pinterestPage)).toBeTruthy();
    expect(pins()).toHaveLength(3);
  });

  it("is kept in the browser without pressing Save", () => {
    const save = vi.fn();
    const before = useDesignStore.getState();
    useDesignStore.setState({ modules: [{ row: 0, col: 0 }] as unknown as typeof before.modules, saveToLocalStorage: save });
    save.mockClear();
    useDesignStore.getState().addMoodboardPin(pin("new", "Terrace"));
    expect(save).toHaveBeenCalledTimes(1);
    useDesignStore.setState({ modules: before.modules, saveToLocalStorage: before.saveToLocalStorage });
  });

  it("knows a page from a picture", () => {
    expect(linkProblem("https://pin.it/abc")).toBe("pinterestPage");
    expect(linkProblem("https://i.pinimg.com/736x/a.jpg")).toBeNull();
    expect(linkProblem("javascript:alert(1)")).toBe("notALink");
    expect(linkProblem("poza mea")).toBe("notALink");
  });
});
