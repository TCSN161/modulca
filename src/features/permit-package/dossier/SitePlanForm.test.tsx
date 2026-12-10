/** 5.30 — the site-plan part of the dossier form: complete groups reach the dossier, partial ones do not. */
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SitePlanForm from "./SitePlanForm";

const field = (name: string) => document.querySelector(`[name="${name}"]`) as HTMLInputElement;

describe("SitePlanForm", () => {
  it("shows RO labels and emits a normalised site plan as the client types", () => {
    const onChange = vi.fn();
    render(<SitePlanForm lang="ro" onChange={onChange} />);
    expect(screen.getByText("Plan de situație (opțional)")).toBeTruthy();
    fireEvent.change(field("site-pw"), { target: { value: "24" } });
    expect(onChange).toHaveBeenLastCalledWith({ streetSide: "south" });
    fireEvent.change(field("site-pd"), { target: { value: "50" } });
    fireEvent.change(field("site-ax"), { target: { value: "4" } });
    fireEvent.change(field("site-ay"), { target: { value: "22" } });
    expect(onChange).toHaveBeenLastCalledWith({ plot: { widthM: 24, depthM: 50 }, streetSide: "south", annex: { x: 4, y: 22 } });
  });
  it("polygon mode and EN / NL labels", () => {
    const onChange = vi.fn();
    const { unmount } = render(<SitePlanForm lang="en" onChange={onChange} value={{ plot: { points: [[0, 0], [20, 0], [20, 30]] } }} />);
    expect(field("site-pts").value).toBe("0 0; 20 0; 20 30");
    fireEvent.change(field("site-pts"), { target: { value: "0 0; 20 0; 20 30; 0 30" } });
    expect(onChange.mock.lastCall?.[0].plot.points).toHaveLength(4);
    unmount();
    render(<SitePlanForm lang="nl" onChange={() => {}} />);
    expect(screen.getByText("Situatieplan (optioneel)")).toBeTruthy();
  });
});
