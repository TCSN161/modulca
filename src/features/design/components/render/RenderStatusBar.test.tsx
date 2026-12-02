// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import RenderStatusBar from "./RenderStatusBar";

const base = {
  aiMode: true, loading: false, error: null, showPreviewHint: true,
  engineLabel: "AI", elapsed: 0, quotaError: false, retryWait: 0, onRetry: () => {},
};

describe("RenderStatusBar", () => {
  afterEach(cleanup);

  it("shows the loading state with elapsed time", () => {
    render(<RenderStatusBar {...base} loading elapsed={12} />);
    expect(screen.getByRole("status").textContent).toContain("12s elapsed");
  });

  it("shows the error with a working retry button", () => {
    const onRetry = vi.fn();
    render(<RenderStatusBar {...base} error="Engine down" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("Engine down");
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("offers Upgrade instead of retry on a quota error", () => {
    render(<RenderStatusBar {...base} error="Limit reached" quotaError />);
    expect(screen.getByRole("link", { name: "Upgrade" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders nothing once an image is shown", () => {
    const { container } = render(<RenderStatusBar {...base} showPreviewHint={false} />);
    expect(container.innerHTML).toBe("");
  });
});
