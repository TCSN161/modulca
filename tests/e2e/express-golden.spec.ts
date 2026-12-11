/**
 * Express golden E2E (8.03, spec v1 §7) — desktop, demo mode, renders mocked.
 *
 *   npx playwright test -c playwright.express.config.ts
 *
 * G1 "Familie Cluj" typed into /express → project saved (localStorage) →
 * 3 renders (E2E_MOCK_RENDERS, 0 engine calls) → presentation opens with them.
 * Not run by the mobile config (playwright.config.ts ignores express-*).
 * 8.04: the img2img base images are attached to the report (and written to
 * test-results/express/bases/), plus the overwrite guard and the plan-limit stop.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import g1 from "../../src/features/express/golden/g1-familie-cluj.json";

const DEMO_USER = { id: "demo-e2e", name: "E2E Express", email: "e2e@modulca.test", tier: g1.tier };

async function readLs<T>(page: Page, key: string): Promise<T | null> {
  return page.evaluate((k) => {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  }, key);
}

test.describe("Express golden briefs", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    // Demo auth: localStorage user + the cookie the proxy checks for /project/*
    await context.addCookies([{ name: "modulca-auth-active", value: "1", url: baseURL! }]);
    await context.addInitScript((user) => {
      if (!localStorage.getItem("modulca-auth")) localStorage.setItem("modulca-auth", JSON.stringify(user));
    }, DEMO_USER);
  });

  test("G1 Familie Cluj: brief → project → 3 mocked renders → presentation", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const renderCalls: { engine: string | null; mock: string | null; mode: string | null }[] = [];
    const bases: { view: string; data: string }[] = [];
    page.on("request", (r) => {
      if (!r.url().includes("/api/ai-render") || r.method() !== "POST") return;
      try {
        const body = r.postDataJSON() as { baseImage?: string };
        if (body?.baseImage) bases.push({ view: ["exterior", "overview", "interior"][bases.length] ?? `view-${bases.length + 1}`, data: body.baseImage });
      } catch { /* not JSON */ }
    });
    page.on("response", (r) => {
      if (r.url().includes("/api/ai-render") && r.request().method() === "POST") {
        const h = r.headers();
        renderCalls.push({ engine: h["x-ai-engine"] ?? null, mock: h["x-ai-mock"] ?? null, mode: h["x-ai-mode"] ?? null });
      }
    });

    await page.goto("/express");
    await expect(page.getByTestId("express-form")).toBeVisible();
    // Submit is enabled only once React hydrated + the demo session loaded:
    // answers typed before hydration would be lost.
    const submit = page.getByTestId("express-form").locator("button[type=submit]");
    await expect(submit).toBeEnabled({ timeout: 60_000 });

    const a = g1.answers;
    await page.selectOption("#x-bedrooms", String(a.bedrooms));
    await page.selectOption("#x-household", String(a.householdSize));
    await page.fill("#x-area", String(a.targetAreaSqm));
    await page.selectOption("#x-budget", a.budgetBand);
    await page.selectOption("#x-style", a.styleId);
    await page.selectOption("#x-finish", a.finishLevel);
    await page.getByTestId("x-wantsOffice").selectOption(a.wantsOffice ? "yes" : "no");
    await page.getByTestId("x-terrace").selectOption(a.terrace ? "yes" : "no");
    await page.getByTestId("x-ownLand").selectOption(a.ownLand ? "yes" : "no");
    await page.fill("#x-plot", String(a.plotAreaSqm));
    await page.selectOption("#x-county", a.county);
    await expect(page.locator("#x-bedrooms")).toHaveValue(String(a.bedrooms));
    await submit.click();

    // Done: the "open presentation" link appears (renders + scene capture can take a while in dev)
    const progress = page.getByTestId("express-progress");
    const openPresentation = progress.locator('a[href*="/presentation?express=1"]');
    await expect(openPresentation).toBeVisible({ timeout: 180_000 });

    // Job (Express-owned localStorage key)
    const job = await readLs<{
      stage: string; projectId: string; projectName: string; modules: number; productCount: number;
      estimateEur: number; renders: { view: string; status: string; engine?: string; mode?: string }[];
      brief: { warnings: string[]; bedrooms: number; householdSize: number; county: string; styleId: string; targetModuleCount: number | null };
    }>(page, "modulca-express-job");
    expect(job).not.toBeNull();
    expect(job!.stage).toBe("done");
    expect(job!.modules).toBe(g1.expect.modules);
    expect(job!.productCount).toBeGreaterThanOrEqual(g1.expect.minProducts);
    expect(job!.estimateEur).toBeGreaterThanOrEqual(g1.expect.estimateEur[0]);
    expect(job!.estimateEur).toBeLessThanOrEqual(g1.expect.estimateEur[1]);
    expect(job!.brief).toMatchObject({
      bedrooms: a.bedrooms, householdSize: a.householdSize, county: a.county, styleId: a.styleId, targetModuleCount: g1.expect.modules,
    });
    expect(job!.brief.warnings).toEqual(g1.expect.warnings);
    expect(job!.renders).toHaveLength(g1.expect.renders);
    for (const r of job!.renders) {
      expect(r.status, `render ${r.view}`).toBe("ok");
      expect(r.engine).toBe("e2e-mock");
    }
    test.info().annotations.push({ type: "render modes", description: job!.renders.map((r) => `${r.view}:${r.mode}`).join(", ") });
    // 8.04: the base images the scene sent (viewer look) — in the report and on disk for review
    const dir = test.info().outputPath("bases");
    mkdirSync(dir, { recursive: true });
    for (const [i, b] of bases.entries()) {
      const m = /^data:(image\/\w+);base64,(.*)$/.exec(b.data);
      if (!m) continue;
      const file = join(dir, `${i + 1}-${b.view}.${m[1].endsWith("png") ? "png" : "jpg"}`);
      writeFileSync(file, Buffer.from(m[2], "base64"));
      await test.info().attach(`base ${b.view}`, { path: file, contentType: m[1] });
    }

    // Every render went to the mock — no engine was called
    expect(renderCalls).toHaveLength(g1.expect.renders);
    for (const c of renderCalls) expect(c).toMatchObject({ engine: "e2e-mock", mock: "1" });

    // Project saved (demo mode → localStorage projects list) with the design inside
    const projects = await readLs<{ id: string; name: string; data: { modules?: { moduleType: string }[]; styleDirection?: string } }[]>(page, "modulca-projects");
    const saved = projects?.find((p) => p.id === job!.projectId);
    expect(saved, "project in the projects list").toBeTruthy();
    expect(saved!.name).toBe(job!.projectName);
    expect(saved!.data.modules).toHaveLength(g1.expect.modules);
    const types = saved!.data.modules!.map((m) => m.moduleType);
    expect(types.filter((t) => t === "bedroom").length, `saved types: ${types.join(",")}`).toBeGreaterThanOrEqual(g1.expect.minBedrooms);
    for (const t of g1.expect.roomTypes) expect(types).toContain(t);

    // 3 saved renders in the design store
    const design = await readLs<{ savedRenders?: { id: string; engine?: string; imageUrl: string }[]; styleDirection?: string; finishLevel?: string }>(page, `modulca-design:${job!.projectId}`);
    const expressRenders = (design?.savedRenders ?? []).filter((r) => r.id.startsWith("express-"));
    expect(expressRenders).toHaveLength(g1.expect.renders);
    for (const r of expressRenders) expect(r.imageUrl).toMatch(/^data:image\//);
    expect(design!.styleDirection).toBe(g1.expect.styleDirection);
    expect(design!.finishLevel).toBe(g1.expect.finishLevel);

    // Presentation opens with the cover + the renders slide
    await openPresentation.click();
    await expect(page).toHaveURL(new RegExp(`/project/${job!.projectId}/presentation\\?express=1`), { timeout: 120_000 });
    await expect(page.getByText(/Scandinavian/i).first()).toBeVisible();
    await page.getByRole("button", { name: /^\d+\. AI Renders$/ }).first().click();
    await expect(page.getByText(new RegExp(`AI Renders · 1 of ${g1.expect.renders}`))).toBeVisible();
    await expect(page.locator('img[src^="data:image/"]').first()).toBeVisible();

    expect(errors, `page errors: ${errors.join(" | ")}`).toEqual([]);
  });

  test("8.04 guard: an unsaved draft is not replaced without confirmation", async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem("e2e-draft-seeded")) return;
      sessionStorage.setItem("e2e-draft-seeded", "1");
      localStorage.setItem("modulca-design:draft", JSON.stringify({ _v: 1, modules: [{ row: 0, col: 0, moduleType: "living", label: "Draft living" }] }));
    });
    await page.goto("/express");
    const submit = page.getByTestId("express-form").locator("button[type=submit]");
    await expect(submit).toBeEnabled({ timeout: 60_000 });
    await submit.click();
    const ask = page.getByTestId("express-overwrite");
    await expect(ask).toBeVisible();
    await expect(page.getByTestId("express-progress")).toHaveCount(0);
    await ask.getByRole("button").last().click(); // cancel
    await expect(ask).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("modulca-design:draft"))).toContain("Draft living");

    await submit.click();
    await page.getByTestId("express-overwrite-confirm").click();
    await expect(page.getByTestId("express-progress").locator('a[href*="/presentation?express=1"]')).toBeVisible({ timeout: 180_000 });
  });

  test("8.04 plan limit: no project may be created → approved message, nothing generated", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/ai-render")) calls.push(r.url()); });
    await page.addInitScript(() => {
      localStorage.setItem("mca_plan_mock", JSON.stringify({
        enforced: true, schemaReady: true, effectiveTier: "free", maxProjects: 2, explorerMaxProjects: 2,
        activeCount: 2, lockedCount: 0, canCreate: false,
        swap: { cooldownDays: 30, lastSwapAt: null, nextSwapAt: null, available: true }, projects: [],
      }));
    });
    await page.goto("/express");
    const submit = page.getByTestId("express-form").locator("button[type=submit]");
    await expect(submit).toBeEnabled({ timeout: 60_000 });
    await submit.click();
    await expect(page.getByTestId("express-plan-blocked")).toBeVisible();
    await expect(page.getByTestId("express-plan-blocked").getByRole("link", { name: /plan/i })).toBeVisible();
    await expect(page.getByTestId("express-progress")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("modulca-express-job"))).toBeNull();
    expect(calls).toEqual([]);
  });
});
