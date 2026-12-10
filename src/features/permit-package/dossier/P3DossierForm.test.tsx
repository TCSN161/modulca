/** 5.31b — P3 part of the dossier form: shown only for P3, typed values stay raw, the dossier gets cleaned data, personal data can be cleared. */
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import P3DossierForm from "./P3DossierForm";
import DossierForm from "./DossierForm";
import { EMPTY_DOSSIER } from "./types";
import { idDocumentRo, isValidCnp } from "./p3";

const field = (name: string) => document.querySelector(`[name="${name}"]`) as HTMLInputElement;

describe("P3DossierForm", () => {
  it("RO labels, personal-data badge and retention text; emits cleaned data", () => {
    const onChange = vi.fn();
    render(<P3DossierForm lang="ro" onChange={onChange} />);
    expect(screen.getByText("Date personale")).toBeTruthy();
    expect(screen.getByTestId("p3-retention").textContent).toMatch(/30 de zile/);
    fireEvent.change(field("p3-domicile"), { target: { value: "Str. Teilor " } });
    expect(field("p3-domicile").value).toBe("Str. Teilor ");
    expect(onChange).toHaveBeenLastCalledWith({ domicile: "Str. Teilor" });
    fireEvent.click(document.querySelector('[name="p3-idType"]') as HTMLInputElement);
    fireEvent.change(field("p3-idSeries"), { target: { value: "xx" } });
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ idType: "ci", idSeries: "XX" });
    fireEvent.click(screen.getByText("Șterge datele personale"));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });
  it("EN / NL labels and the metropolitan warning", () => {
    const { unmount } = render(<P3DossierForm lang="en" onChange={() => {}} value={{ metropolitan: "yes" }} />);
    expect(screen.getByText(/building permit \(P4\) is needed/)).toBeTruthy();
    unmount();
    render(<P3DossierForm lang="nl" onChange={() => {}} />);
    expect(screen.getByText("Persoonsgegevens")).toBeTruthy();
  });
  it("is shown in the dossier form only for P3", () => {
    const { unmount } = render(<DossierForm projectId="local-1" value={EMPTY_DOSSIER} onChange={() => {}} lang="ro" />);
    expect(screen.queryByTestId("p3-dossier")).toBeNull();
    unmount();
    render(<DossierForm projectId="local-1" value={EMPTY_DOSSIER} onChange={() => {}} lang="ro" p3 />);
    expect(screen.getByTestId("p3-dossier")).toBeTruthy();
  });
  it("composes the ID line and checks the CNP", () => {
    expect(idDocumentRo({ idType: "ci", idSeries: "XX", idNumber: "123456", idIssuedBy: "SPCLEP Exemplu", idIssuedOn: "2020-01-31" }))
      .toBe("carte de identitate seria XX nr. 123456, eliberat(ă) de SPCLEP Exemplu, la data 31.01.2020");
    expect(isValidCnp("1234567890123")).toBe(false);
  });
});
