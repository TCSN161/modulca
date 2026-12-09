#!/usr/bin/env node
/**
 * ai-renders-526.mjs — session 5.26: what can our FREE image engines do for
 *   (1) photomontage of a module in a garden photo,
 *   (2) interior render from the app's 3D/plan view,
 *   (3) finish / style variations on the SAME image?
 *
 * Usage:  node scripts/ai-renders-526.mjs <engine> <job> [seed]
 *   engines: klein-space  qwen2511-space  qwen2509-space  kontext-space
 *            horde-depth  horde-img2img  pollinations-t2i
 *   jobs:    see JOBS below (inputs in docs/research/ai-renders-5.26/inputs/)
 *
 *   cf-klein = prod engine `cloudflare-klein` called directly (CF Workers AI,
 *     free 10k neurons/day, ≈126 neurons per 1024 img2img; up to 4 reference
 *     images input_image_0..3). Needs CLOUDFLARE_ACCOUNT_ID/_API_TOKEN:
 *       node --env-file=.env.local scripts/ai-renders-526.mjs cf-klein <job>
 *     The key is only sent to api.cloudflare.com, never printed.
 *
 * All other engines are keyless and free:
 *   - *-space = public Hugging Face Spaces (ZeroGPU, anonymous quota per IP).
 *     klein-space runs FLUX.2 [klein] 4B = the SAME model as our prod engine
 *     `cloudflare-klein` (CF Workers AI), so its output is representative.
 *   - horde-* = AI Horde anonymous key 0000000000 (= prod `ai-horde`).
 *   - pollinations-t2i = Pollinations classic text2img (= prod `pollinations`).
 * Outputs: …/out/<job>--<engine>.<ext>; one JSON row per run in …/out/results.jsonl.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("docs/research/ai-renders-5.26");
const IN = path.join(ROOT, "inputs");
const OUT = path.join(ROOT, "out");
fs.mkdirSync(OUT, { recursive: true });

const MODULE =
  "a single prefabricated 3x3 m timber garden room (cube about 3 m wide, 3 m deep, 2.5 m high), " +
  "flat roof with a thin dark fascia, vertical natural larch board cladding, one full-height glazed door " +
  "with a black aluminium frame";
const KEEP = "Keep the exact camera, perspective, framing, lighting direction and every other element of the image unchanged.";

/** job → { inputs: [files], prompt, w, h } */
const JOBS = {
  /* ── inputs we generate ourselves (no third-party photo of private property) ── */
  "plot-gen": {
    inputs: [], w: 1024, h: 704,
    prompt: "realistic smartphone photo of an empty private backyard garden in a Romanian suburb, flat mown lawn in the middle, " +
      "old wooden fence at the back, two fruit trees, a few shrubs, neighbour house roof far behind, overcast soft daylight, " +
      "eye level, 28mm, no people, no text",
  },

  "module-gen": {
    inputs: [], w: 1024, h: 704,
    prompt: `Architectural product photo of ${MODULE}, three-quarter view from eye level, standing on a plain light grey paved yard, overcast soft light, photorealistic, whole building visible, no people, no text`,
  },

  /* ── 1. photomontage ── */
  // (a) instruction only: plot photo + text
  "foto-instr": {
    inputs: ["plot.jpg"], w: 1024, h: 704,
    prompt: `Add ${MODULE} standing on the lawn in the middle of this garden, at realistic scale (about as tall as the fence ` +
      `plus one metre), sitting on small concrete footings, with a soft contact shadow. ${KEEP} Photorealistic photo.`,
  },
  // (b) rough composite (app massing pasted at the right scale) → harmonise
  "foto-comp": {
    inputs: ["plot-composite.jpg"], w: 1024, h: 704,
    prompt: `Make the simple grey box in this garden photo a photorealistic ${MODULE}. Keep its exact position, size, ` +
      `proportions and outline. Add a realistic contact shadow on the grass. ${KEEP}`,
  },
  // (c) two references: plot photo + module image (multi-reference engines only)
  "foto-2ref": {
    inputs: ["plot.jpg", "module-ref.jpg"], w: 1024, h: 704,
    prompt: `Place the timber garden room from image 2 on the lawn of the garden in image 1, at realistic scale ` +
      `(3 m wide, 2.5 m high), same design, materials and flat roof as image 2, with a soft contact shadow. ` +
      `Keep the garden of image 1 exactly as it is: same camera, fence, trees and light. Photorealistic photo.`,
  },

  // (d) two modules joined (6 x 3 m), plot photo + module reference
  "foto-2mod": {
    inputs: ["plot.jpg", "module-ref.jpg"], w: 1024, h: 704,
    prompt: `Place TWO of the timber garden rooms from image 2, joined side by side into one 6 m long, 3 m deep, 2.5 m high ` +
      `building with one continuous flat roof, on the lawn of the garden in image 1, at realistic scale, same materials as ` +
      `image 2, with a soft contact shadow. Keep the garden of image 1 exactly as it is: same camera, fence, trees and light. ` +
      `Photorealistic photo.`,
  },

  /* ── 2. interior from the app's views ── */
  "int-office-top": {
    inputs: ["app-office-top.jpg"], w: 1024, h: 1024,
    prompt: "Turn this 3D top view of a 2.5 x 2.5 m garden office into a photorealistic architectural render seen from the " +
      "same high angle. Keep the exact camera, the square room, wall thickness, the window strip and every furniture " +
      "position (L-shaped desk, office chair, bookshelf, file cabinet). Warm oak floor, white walls, natural daylight, " +
      "Scandinavian minimal style, photorealistic, 35mm.",
  },
  "int-bedroom-cut": {
    inputs: ["app-bedroom-cutaway.jpg"], w: 1024, h: 576,
    prompt: "Turn this 3D cutaway of a small timber garden room (bedroom with a double bed, two nightstands, a wardrobe, " +
      "windows and a doorway) into a photorealistic architectural cutaway render from the same angle. Keep the exact " +
      "camera, the square plan, the cut walls, all openings and furniture positions. Light birch plywood walls, oak floor, " +
      "linen bedding, soft daylight, photorealistic.",
  },
  "int-kitchen-eye": {
    inputs: ["app-kitchen-eye.jpg"], w: 1024, h: 576,
    prompt: "Turn this simple 3D view of a small timber module (doorway on the left, large window on the right, kitchen unit " +
      "visible through the window) into a photorealistic photo. Keep the exact camera, wall positions, door and window " +
      "openings. Natural larch cladding outside, white interior, soft daylight, photorealistic architectural photography.",
  },

  /* ── 3. finish variations on the SAME image (input = best output of 1/2) ── */
  "var-ext-dark": {
    inputs: ["var-base-exterior.jpg"], w: 1024, h: 704,
    prompt: `Change only the facade cladding of the garden room to charred black timber (shou sugi ban) vertical boards. ${KEEP} Keep the building's shape, size, door, roof and the whole garden identical.`,
  },
  "var-ext-anthracite": {
    inputs: ["var-base-exterior.jpg"], w: 1024, h: 704,
    prompt: `Change only the facade of the garden room to smooth anthracite grey fibre-cement panels. ${KEEP} Keep the building's shape, size, door, roof and the whole garden identical.`,
  },
  "var-ext-light": {
    inputs: ["var-base-exterior.jpg"], w: 1024, h: 704,
    prompt: `Change only the facade cladding of the garden room to very light, almost white-washed pale spruce vertical boards. ${KEEP} Keep the building's shape, size, door, roof and the whole garden identical.`,
  },
  "var-int-white": {
    inputs: ["var-base-interior.jpg"], w: 1024, h: 1024,
    prompt: `Change only the wall and ceiling finish to smooth matt white paint. ${KEEP} Keep the room geometry, floor, furniture and their positions identical.`,
  },
  "var-int-wood": {
    inputs: ["var-base-interior.jpg"], w: 1024, h: 1024,
    prompt: `Change only the wall and ceiling finish to warm natural pine wood boards. ${KEEP} Keep the room geometry, floor, furniture and their positions identical.`,
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mime = (f) => (f.endsWith(".png") ? "image/png" : "image/jpeg");

/* ── Gradio Space client (anonymous) ── */
async function space(host, buildData, job, w, h) {
  const files = [];
  for (const f of job.inputs) {
    const up = new FormData();
    up.append("files", new Blob([fs.readFileSync(path.join(IN, f))], { type: mime(f) }), f);
    const ur = await fetch(`https://${host}/gradio_api/upload`, { method: "POST", body: up });
    const [p] = await ur.json();
    if (!p) throw new Error(`upload ${ur.status}`);
    files.push({ image: { path: p, orig_name: f, mime_type: mime(f), meta: { _type: "gradio.FileData" } }, caption: null });
  }
  const r = await fetch(`https://${host}/gradio_api/call/infer`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: buildData(files, job.prompt, w, h) }),
  });
  const j = await r.json();
  if (!j.event_id) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  const sse = await (await fetch(`https://${host}/gradio_api/call/infer/${j.event_id}`)).text();
  const m = /event: complete\ndata: (.*)/.exec(sse);
  if (!m) throw new Error(`space: ${sse.slice(-300).replace(/\s+/g, " ")}`);
  const out = JSON.parse(m[1]);
  const first = Array.isArray(out[0]) ? out[0][0] : out[0];
  const url = first?.url || first?.image?.url;
  if (!url) throw new Error(`no url ${m[1].slice(0, 200)}`);
  return { buf: Buffer.from(await (await fetch(url)).arrayBuffer()), note: `seed=${out[1] ?? "?"}` };
}

/* ── AI Horde (anonymous), same settings family as prod aihorde.ts ── */
async function horde(job, control, seed) {
  const W = Math.round(Math.min(576, (576 * job.w) / Math.max(job.w, job.h)) / 64) * 64;
  const H = Math.round(Math.min(576, (576 * job.h) / Math.max(job.w, job.h)) / 64) * 64;
  const params = { width: W, height: H, steps: control ? 15 : 25, cfg_scale: 7, sampler_name: "k_euler_a", n: 1, seed: String(seed) };
  if (control) { params.control_type = control; params.denoising_strength = 1.0; } else params.denoising_strength = 0.55;
  const body = {
    prompt: `${job.prompt.replace(/bedroom/gi, "sleeping quarters").replace(/\bbed\b/gi, "sleeping platform")} ### cartoon, lowpoly, clay, blurry, distorted`,
    params, nsfw: false, censor_nsfw: true, r2: true, shared: false, models: ["Deliberate"],
    source_image: fs.readFileSync(path.join(IN, job.inputs[0])).toString("base64"), source_processing: "img2img",
  };
  const r = await fetch("https://aihorde.net/api/v2/generate/async", {
    method: "POST", headers: { apikey: "0000000000", "Content-Type": "application/json", "Client-Agent": "modulca-research:1.0:anon" },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!j.id) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  for (let i = 0; i < 240; i++) {
    await sleep(5000);
    const s = await (await fetch(`https://aihorde.net/api/v2/generate/check/${j.id}`)).json();
    if (s.done) break;
    if (s.faulted || s.is_possible === false) throw new Error(`horde faulted/impossible`);
  }
  const st = await (await fetch(`https://aihorde.net/api/v2/generate/status/${j.id}`)).json();
  const g = st.generations?.[0];
  if (!g?.img) throw new Error("no image (timeout 20 min)");
  if (g.censored) throw new Error(`censored placeholder worker=${g.worker_name}`);
  const buf = g.img.startsWith("http") ? Buffer.from(await (await fetch(g.img)).arrayBuffer()) : Buffer.from(g.img, "base64");
  return { buf, note: `${W}x${H} ${g.model}` };
}

async function pollinations(job, seed) {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(job.prompt)}?width=${job.w}&height=${job.h}&nologo=true&nofeed=true&seed=${seed}&safe=true`;
  const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return { buf: Buffer.from(await r.arrayBuffer()) };
}

/* ── Cloudflare Workers AI, FLUX.2 klein 4B (same call as prod cloudflareKlein.ts, + multi-reference) ── */
async function cfKlein(job, seed) {
  const acct = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acct || !tok) throw new Error("CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN not set");
  const form = new FormData();
  form.append("prompt", job.prompt);
  form.append("width", String(job.w));
  form.append("height", String(job.h));
  form.append("seed", String(seed));
  job.inputs.forEach((f, i) =>
    form.append(`input_image_${i}`, new Blob([fs.readFileSync(path.join(IN, f))], { type: mime(f) }), f));
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acct}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`, {
    method: "POST", headers: { Authorization: `Bearer ${tok}` }, body: form, signal: AbortSignal.timeout(90_000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  const b64 = (await r.json()).result?.image;
  if (!b64) throw new Error("no image");
  return { buf: Buffer.from(b64, "base64") };
}

const ENGINES = {
  "cf-klein": (job, seed) => cfKlein(job, seed),
  "klein-space": (job, seed) => space("black-forest-labs-flux-2-klein-4b.hf.space",
    (imgs, p, w, h) => [p, imgs, "Distilled (4 steps)", seed, false, w, h, 4, 1, false], job, job.w, job.h),
  "qwen2511-space": (job, seed) => space("qwen-qwen-image-edit-2511.hf.space",
    (imgs, p, w, h) => [imgs, p, seed, false, 4, 40, h, w, false], job, job.w, job.h),
  "qwen2509-space": (job, seed) => space("qwen-qwen-image-edit-2509.hf.space",
    (imgs, p, w, h) => [imgs, p, seed, false, 4, 40, h, w, false], job, job.w, job.h),
  "kontext-space": (job, seed) => space("black-forest-labs-flux-1-kontext-dev.hf.space",
    (imgs, p) => [imgs[0].image, p, seed, false, 2.5, 28], job),
  "horde-depth": (job, seed) => horde(job, "depth", seed),
  "horde-img2img": (job, seed) => horde(job, null, seed),
  "pollinations-t2i": (job, seed) => pollinations(job, seed),
};

const [engine, jobId, seedArg] = process.argv.slice(2);
if (!ENGINES[engine] || !JOBS[jobId]) {
  console.error(`usage: <engine> <job> [seed]\n engines: ${Object.keys(ENGINES).join(" ")}\n jobs: ${Object.keys(JOBS).join(" ")}`);
  process.exit(1);
}
const seed = Number(seedArg ?? 42);
const t0 = Date.now();
const row = { engine, job: jobId, seed, at: new Date().toISOString() };
try {
  const { buf, note } = await ENGINES[engine](JOBS[jobId], seed);
  const ext = buf[0] === 0x89 ? "png" : buf[0] === 0x52 ? "webp" : "jpg";
  const file = `${jobId}--${engine}${seedArg ? `-s${seed}` : ""}.${ext}`;
  fs.writeFileSync(path.join(OUT, file), buf);
  Object.assign(row, { ok: true, file, s: Math.round((Date.now() - t0) / 100) / 10, note });
} catch (err) {
  Object.assign(row, { ok: false, s: Math.round((Date.now() - t0) / 100) / 10, error: String(err.message || err).slice(0, 300) });
}
console.log(JSON.stringify(row));
fs.appendFileSync(path.join(OUT, "results.jsonl"), JSON.stringify(row) + "\n");
