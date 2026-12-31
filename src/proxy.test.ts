// @vitest-environment node
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";
import { USE_CASES } from "@/features/showcase/uses";
import { BUSINESS_USES } from "@/features/showcase/business";

const visit = (path: string) => proxy(new NextRequest(new URL(path, "https://www.modulca.eu")));
const redirectedTo = (path: string) => visit(path).headers.get("location");

describe("proxy: what a visitor without an account can open", () => {
  it("every page the public site links to is open", () => {
    const publicPages = ["/", "/portfolio", "/pricing", "/faq", "/privacy", "/terms", "/cookies", "/blog", "/library", "/calculator-anexa"];
    for (const path of [...publicPages, ...[...USE_CASES, ...BUSINESS_USES].map((u) => `/uses/${u.slug}`)]) {
      expect(redirectedTo(path), path).toBeNull();
    }
  });

  it("the dashboard still asks for sign-in", () => {
    expect(redirectedTo("/dashboard")).toContain("/login?returnTo=%2Fdashboard");
  });

  it("'Vreau o anexă' opens the annex entry without an account", () => {
    expect(redirectedTo("/project/new?start=annex")).toBe("https://www.modulca.eu/project/guest/choose?start=annex");
    expect(redirectedTo("/project/guest/choose?start=annex")).toBeNull();
    expect(redirectedTo("/project/guest/design")).toBeNull();
  });

  it("a public model opens without an account", () => {
    for (const u of USE_CASES) {
      expect(redirectedTo(`/project/new?use=${u.slug}`)).toBe(`https://www.modulca.eu/project/guest/choose?use=${u.slug}`);
    }
  });

  it("any other new project leads a new visitor to sign-up and keeps the choice", () => {
    expect(redirectedTo("/project/new?preset=house-compact")).toContain("/register?returnTo=%2Fproject%2Fnew%3Fpreset%3Dhouse-compact");
    expect(redirectedTo("/project/new?use=//evil.example")).toContain("/register?returnTo=");
  });

  it("saved projects and the save page still ask for sign-in", () => {
    expect(redirectedTo("/project/0b1c/design")).toContain("/login?returnTo=");
    expect(redirectedTo("/save-project")).toContain("/login?returnTo=%2Fsave-project");
  });

  it("with a session, 'Vreau o anexă' is unchanged", () => {
    const req = new NextRequest(new URL("/project/new?start=annex", "https://www.modulca.eu"), { headers: { cookie: "modulca-auth-active=1" } });
    expect(proxy(req).headers.get("location")).toBeNull();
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
