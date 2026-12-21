// @vitest-environment node
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";
import { USE_CASES } from "@/features/showcase/uses";

const visit = (path: string) => proxy(new NextRequest(new URL(path, "https://www.modulca.eu")));
const redirectedTo = (path: string) => visit(path).headers.get("location");

describe("proxy: what a visitor without an account can open", () => {
  it("every page the public site links to is open", () => {
    const publicPages = ["/", "/portfolio", "/pricing", "/faq", "/privacy", "/terms", "/cookies", "/blog", "/library", "/calculator-anexa"];
    for (const path of [...publicPages, ...USE_CASES.map((u) => `/uses/${u.slug}`)]) {
      expect(redirectedTo(path), path).toBeNull();
    }
  });

  it("the dashboard still asks for sign-in", () => {
    expect(redirectedTo("/dashboard")).toContain("/login?returnTo=%2Fdashboard");
  });

  it("starting a project leads a new visitor to sign-up and keeps the chosen annex", () => {
    expect(redirectedTo("/project/new?start=annex&use=sauna")).toContain(
      "/register?returnTo=%2Fproject%2Fnew%3Fstart%3Dannex%26use%3Dsauna",
    );
  });
});

describe("proxy: where it runs at all (each run is a billed function call)", () => {
  const runs = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });

  it.each(["/dashboard", "/dashboard/account", "/project/new?start=annex", "/project/abc-123/design", "/project/demo", "/express", "/admin"])(
    "private: %s",
    (url) => expect(runs(url)).toBe(true),
  );

  it.each(["/", "/pricing", "/uses/sauna", "/project/demo/choose", "/images/uses/gazebo.jpg", "/models/x.glb", "/api/health", "/robots.txt", "/sitemap.xml", "/wp-admin", "/login"])(
    "public, no run: %s",
    (url) => expect(runs(url)).toBe(false),
  );
});
