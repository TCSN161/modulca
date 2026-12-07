// Real screenshots of the platform for the home page section "what you do here".
// Needs the dev server on :3000 and Google Chrome. Run from the repo root:
//   node docs/research/site/capture-platform.js [debugDir]
// Writes public/images/platform/<step>-<lang>.jpg (960 x 720).
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const sharp = require("sharp");

const BASE = "http://localhost:3000";
const OUT = path.join(process.cwd(), "public/images/platform");
const DEBUG = process.argv[2];
// a residential street in a village (public map point, not anyone's plot)
const LAND = "/project/demo/land?mode=play&lat=44.49345&lng=26.18830";
const messages = (lang) => require(path.join(process.cwd(), `src/i18n/messages/${lang}.json`));

async function open(page, route) {
  await page.goto(`${BASE}${route}`, { timeout: 120000 });
  await page.waitForTimeout(9000);
  // hide the Next.js dev badge
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
}

/** Crop a 4:3 area (CSS px) and store it at 960 x 720. */
async function save(page, name, clip) {
  const buf = await page.screenshot({ clip });
  await sharp(buf).resize(960, 720).jpeg({ quality: 82 }).toFile(path.join(OUT, `${name}.jpg`));
  if (DEBUG) await page.screenshot({ path: path.join(DEBUG, `full-${name}.jpg`), type: "jpeg", quality: 60 });
}

const click = (page, name) => page.getByRole("button", { name }).first().click({ timeout: 8000 }).catch(() => console.log("no button", name));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  const setLang = (lang) => ctx.addCookies([{ name: "modulca-locale", value: lang, url: BASE }]);

  // one demo project, built once: a garden spot in a village, two modules
  await setLang("ro");
  await open(page, "/project/demo/choose");
  await click(page, "Decline");
  await page.getByText("Începe explorarea").click();
  await page.waitForTimeout(8000);
  // draw a small build area and place a living module and a bathroom on its grid
  await open(page, LAND);
  await page.getByText("Sari peste").click().catch(() => {});
  await click(page, "Străzi");
  await click(page, "Desenează zona de construit");
  const map = await page.locator(".leaflet-container").boundingBox();
  const cx = map.x + map.width / 2;
  const cy = map.y + map.height / 2;
  for (const [dx, dy] of [[-48, -30], [48, -30], [48, 30], [-48, 30]]) {
    await page.mouse.click(cx + dx, cy + dy);
    await page.waitForTimeout(700);
  }
  await click(page, "Termină desenul");
  await page.waitForTimeout(4000);
  await click(page, "Așază module").catch(() => {});
  await page.waitForTimeout(1500);
  await page.locator(".leaflet-control-zoom-out").click();
  await page.waitForTimeout(3000);

  // the grid cells are the small equal squares drawn on the map
  const cells = (await page.$$eval(".leaflet-overlay-pane path", (els) =>
    els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }))))
    .filter((r) => r.w > 20 && r.w < 140 && Math.abs(r.w - r.h) < 4);
  if (cells.length < 2) throw new Error(`grid not found (${cells.length} cells)`);
  const mid = { x: cells.reduce((a, c) => a + c.x, 0) / cells.length, y: cells.reduce((a, c) => a + c.y, 0) / cells.length };
  const first = [...cells].sort((a, b) => Math.hypot(a.x - mid.x, a.y - mid.y) - Math.hypot(b.x - mid.x, b.y - mid.y))[0];
  const next = cells.find((c) => Math.abs(c.y - first.y) < 3 && Math.abs(c.x - first.x - first.w) < 4);
  await click(page, /^Living/);
  await page.mouse.click(first.x, first.y);
  await page.waitForTimeout(800);
  await click(page, /^Baie/);
  await page.mouse.click(next.x, next.y);
  await page.waitForTimeout(1500);

  for (const lang of ["ro", "en", "nl"]) {
    await setLang(lang);

    await open(page, LAND);
    await click(page, "Decline");
    const streets = messages(lang).land;
    const label = JSON.stringify(streets).match(/"(Străzi|Streets|Straten|Stratenkaart)"/)?.[1];
    if (label) await click(page, label);
    await page.waitForTimeout(4000);
    await save(page, `land-${lang}`, { x: 0, y: 58, width: 988, height: 741 });

    await open(page, "/project/demo/visualize");
    await click(page, "All Modules");
    await page.waitForTimeout(6000);
    await save(page, `model-${lang}`, { x: 258, y: 200, width: 700, height: 525 });

    await open(page, "/project/demo/render");
    await click(page, /^Interior/);
    await page.waitForTimeout(6000);
    await save(page, `render-${lang}`, { x: 256, y: 130, width: 704, height: 528 });

    await open(page, "/project/demo/technical");
    await click(page, /Permit Tracker/);
    await page.waitForTimeout(4000);
    await save(page, `paperwork-${lang}`, { x: 768, y: 64, width: 512, height: 384 });
    console.log("done", lang);
  }
  await browser.close();
})();
