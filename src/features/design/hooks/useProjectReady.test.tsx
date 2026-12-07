/** 1.10: presentation (and other steps) wait for the project before showing "empty". */
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { useAuthStore } from "@/features/auth/store";
import { ProjectLoadingContext, useProjectReady } from "./useProjectReady";

function Probe() {
  return <span data-testid="probe">{useProjectReady() ? "ready" : "waiting"}</span>;
}

describe("useProjectReady (1.10)", () => {
  beforeEach(() => {
    useAuthStore.setState({ sessionChecked: true, isAuthenticated: false });
  });

  it("is ready after mount when the session is known and no cloud load is pending", () => {
    render(<Probe />);
    expect(screen.getByTestId("probe").textContent).toBe("ready");
  });

  it("waits while the session is unknown", () => {
    useAuthStore.setState({ sessionChecked: false, isAuthenticated: false });
    render(<Probe />);
    expect(screen.getByTestId("probe").textContent).toBe("waiting");
  });

  it("waits while CloudSyncProvider is loading the project, then flips", () => {
    const { rerender } = render(
      <ProjectLoadingContext.Provider value={true}><Probe /></ProjectLoadingContext.Provider>,
    );
    expect(screen.getByTestId("probe").textContent).toBe("waiting");
    rerender(<ProjectLoadingContext.Provider value={false}><Probe /></ProjectLoadingContext.Provider>);
    expect(screen.getByTestId("probe").textContent).toBe("ready");
  });
});
