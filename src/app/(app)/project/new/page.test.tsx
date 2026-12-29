import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";

const { mockSave, mockPush, query } = vi.hoisted(() => ({ mockSave: vi.fn(), mockPush: vi.fn(), query: { value: "" } }));
vi.mock("@/features/auth/projectService", () => ({ saveProject: (...a: unknown[]) => mockSave(...a) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(query.value),
}));

import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";
import Page from "./page";

const NewProjectPage = () => (
  <NextIntlClientProvider locale="en" messages={en}>
    <Page />
  </NextIntlClientProvider>
);
import { useAuthStore } from "@/features/auth/store";

describe("/project/new (BUG-ST10)", () => {
  beforeEach(() => {
    localStorage.clear();
    query.value = "";
    mockSave.mockReset().mockResolvedValue({ ok: true, value: { id: "p9", name: "Casa" } });
    useAuthStore.setState({ userId: "u1", isAuthenticated: true, userTier: "constructor" });
  });

  it("template buttons have accessible names and the choice is saved", async () => {
    render(<NewProjectPage />);
    const btn = screen.getByRole("button", { name: "Compact House, 4 modules" });
    fireEvent.click(btn);
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(screen.getByLabelText("Project Name"), { target: { value: "Casa" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Create Project" }));
    });
    const data = mockSave.mock.calls[0][1].data;
    expect(data.preset).toBe("house-compact");
    expect(data.modules).toHaveLength(4);
    expect(mockPush).toHaveBeenCalledWith("/project/p9/land");
  });

  it("?use= from a public use page saves the same module types in a row", async () => {
    query.value = "use=sauna";
    render(<NewProjectPage />);
    fireEvent.change(screen.getByLabelText("Project Name"), { target: { value: "Sauna" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Create Project" }));
    });
    const data = mockSave.mock.calls[0][1].data;
    expect(data.gridCells).toEqual([
      { row: 0, col: 0, moduleType: "sauna", layoutPreset: "cabin" },
      { row: 0, col: 1, moduleType: "gazebo", layoutPreset: "loungers" },
    ]);
    expect(data.modules).toHaveLength(2);
  });

  it("?use=garden-storage gives the low shed of the page, not a high workshop with a bench", async () => {
    query.value = "use=garden-storage";
    render(<NewProjectPage />);
    fireEvent.change(screen.getByLabelText("Project Name"), { target: { value: "Magazie" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Create Project" }));
    });
    const data = mockSave.mock.calls[0][1].data;
    expect(data.modules).toHaveLength(1);
    expect(data.modules[0]).toMatchObject({ moduleType: "workshop", layoutPreset: "garden-shed", heightVariant: "sunk" });
  });

  it("5.17: 'I want an annex' creates an empty project and opens the annex entry", async () => {
    render(<NewProjectPage />);
    fireEvent.click(screen.getByTestId("template-house-compact"));
    const annex = screen.getByTestId("new-project-annex");
    fireEvent.click(annex);
    expect(annex.getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(screen.getByLabelText("Project Name"), { target: { value: "Anexa" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Create Project" }));
    });
    const data = mockSave.mock.calls[0][1].data;
    expect(data.preset).toBeUndefined();
    expect(data.modules).toBeUndefined();
    expect(mockPush).toHaveBeenCalledWith("/project/p9/choose?start=annex");
  });

  it("5.17: ?start=annex preselects the annex option", () => {
    query.value = "start=annex";
    render(<NewProjectPage />);
    expect(screen.getByTestId("new-project-annex").getAttribute("aria-pressed")).toBe("true");
  });
});
