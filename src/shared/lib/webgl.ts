"use client";

import { Component, type ReactNode } from "react";

/**
 * True when the browser can create a WebGL context (the test context is released right away).
 * False on machines without a GPU / with hardware acceleration off
 * (Sentry: "Error creating WebGL context", Linux Chrome, /project/:id/output).
 */
export function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Catches a 3D canvas crash (e.g. the WebGL context cannot be created) and shows `fallback` instead of failing the whole page. */
export class WebGLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
