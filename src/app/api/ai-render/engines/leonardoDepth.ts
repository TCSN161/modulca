/**
 * `leonardo-depth` — Leonardo Vision XL + Depth ControlNet (3.14, 2026-12-02).
 *
 * Fallback 2 of the 3D → render (img2img) chain:
 *   cloudflare-klein (free) → ai-horde ControlNet depth (free) → leonardo-depth
 * It only runs when both free engines failed, and it only spends the tokens
 * already prepaid on the Leonardo account (guard: ./leonardoBudget.ts).
 *
 * Flow (same as the 27 Nov bake-off, scripts/engines-bakeoff-3d.mjs):
 *   POST /init-image → presigned S3 upload of the control input →
 *   POST /generations with controlnets[{ preprocessorId: 20 (depth) }] →
 *   poll GET /generations/{id} → download → DELETE init image + generation
 *   (our users' 3D captures do not stay on Leonardo's servers).
 *
 * Control input: the client depth map when it sent one (controlType "depth"),
 * else the RGB capture (Leonardo's depth preprocessor estimates it).
 * Bake-off: 12 tokens/render, 12–31 s, geometry 3.5/5, quality 2.5/5.
 */
import type { AiRenderEngine, AiRenderRequest, AiRenderResult } from "./types";
import type { EngineEntry } from "./structureRegistry";
import { pickControlInput } from "./structureFunding";
import {
  LEONARDO_API, isLeonardoDepthAvailable, isUnfundedStatus, leonardoKey, parkLeonardo, recordLeonardoSpend,
} from "./leonardoBudget";
import { devLog } from "@/shared/lib/devLog";

/** Leonardo Vision XL (SDXL) — the model used in the bake-off. */
export const LEONARDO_VISION_XL = "5c232a9e-9061-4777-980a-ddc8e65647c6";
/** Leonardo ControlNet preprocessor ids: 20 = Depth (SDXL), 19 = Edge. */
export const LEONARDO_DEPTH_PREPROCESSOR = 20;
const POLL_MS = 3_000;
const MAX_WAIT_MS = 90_000;
/** The uploaded control image can take a few seconds to reach Leonardo's CDN; until then /generations says 404. */
const UPLOAD_RETRY_MS = [1_500, 3_000, 5_000];

/** Fit to long side 1024, multiples of 8, each side within 512–1536. */
export function leonardoSize(w: number, h: number): { width: number; height: number } {
  const W = Number.isFinite(w) && w > 0 ? w : 1024;
  const H = Number.isFinite(h) && h > 0 ? h : 576;
  const s = 1024 / Math.max(W, H);
  const fit = (d: number) => Math.min(1536, Math.max(512, Math.round((d * s) / 8) * 8));
  return { width: fit(W), height: fit(H) };
}

function extOf(b64: string | undefined, raw: Buffer): "png" | "jpg" | "webp" {
  const m = /^data:image\/(png|jpe?g|webp)/i.exec(b64 ?? "");
  if (m) return m[1].toLowerCase().startsWith("jp") ? "jpg" : (m[1].toLowerCase() as "png" | "webp");
  if (raw[0] === 0x89 && raw[1] === 0x50) return "png";
  if (raw[0] === 0x52 && raw[1] === 0x49) return "webp";
  return "jpg";
}

const MIME = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" } as const;

async function cleanup(key: string, initId?: string, genId?: string): Promise<void> {
  const H = { Authorization: `Bearer ${key}` };
  await Promise.allSettled([
    initId ? fetch(`${LEONARDO_API}/init-image/${initId}`, { method: "DELETE", headers: H }) : null,
    genId ? fetch(`${LEONARDO_API}/generations/${genId}`, { method: "DELETE", headers: H }) : null,
  ]);
}

export const leonardoDepthEngine: AiRenderEngine = async (req: AiRenderRequest): Promise<AiRenderResult | null> => {
  const key = leonardoKey();
  if (!key || !req.baseImage) return null;
  const control = pickControlInput("depth", req);
  if (!control) return null;
  const sourceB64 = req.controlImage && req.controlType !== "canny" ? req.controlImage : req.baseImage;
  const raw = Buffer.from(control, "base64");
  const ext = extOf(sourceB64, raw);
  const H = { Authorization: `Bearer ${key}`, "Content-Type": "application/json", accept: "application/json" };
  const start = Date.now();
  let initId: string | undefined;
  let genId: string | undefined;

  try {
    // 1. Presigned upload slot for the control input
    const ir = await fetch(`${LEONARDO_API}/init-image`, { method: "POST", headers: H, body: JSON.stringify({ extension: ext }) });
    if (!ir.ok) {
      if (isUnfundedStatus(ir.status)) parkLeonardo();
      console.error(`[leonardo-depth] init-image ${ir.status}`);
      return null;
    }
    const u = (await ir.json())?.uploadInitImage as { id?: string; url?: string; fields?: string } | undefined;
    if (!u?.id || !u.url || !u.fields) return null;
    initId = u.id;
    const form = new FormData();
    for (const [k, v] of Object.entries(JSON.parse(u.fields) as Record<string, string>)) form.append(k, v);
    form.append("file", new Blob([new Uint8Array(raw)], { type: MIME[ext] }), `control.${ext}`);
    const s3 = await fetch(u.url, { method: "POST", body: form });
    if (!s3.ok) {
      console.error(`[leonardo-depth] upload ${s3.status}`);
      return null;
    }

    // 2. Generation: Vision XL + Depth ControlNet, no alchemy (12 tokens)
    const { width, height } = leonardoSize(req.width, req.height);
    const generate = () => fetch(`${LEONARDO_API}/generations`, {
      method: "POST", headers: H,
      body: JSON.stringify({
        prompt: req.prompt.slice(0, 1400),
        negative_prompt: "blurry, low quality, distorted, cartoon, text, watermark, letters",
        modelId: LEONARDO_VISION_XL,
        width, height, num_images: 1, alchemy: false,
        seed: Number(req.seed) % 4294967295 || undefined,
        controlnets: [{ initImageId: initId, initImageType: "UPLOADED", preprocessorId: LEONARDO_DEPTH_PREPROCESSOR, weight: 0.8, strengthType: "High" }],
      }),
    });
    let gr = await generate();
    for (const wait of UPLOAD_RETRY_MS) {
      // A refused job costs no tokens, so asking again is free.
      if (gr.status !== 404) break;
      await new Promise((r) => setTimeout(r, wait));
      gr = await generate();
    }
    if (!gr.ok) {
      if (isUnfundedStatus(gr.status)) parkLeonardo();
      console.error(`[leonardo-depth] generations ${gr.status}`, (await gr.text().catch(() => "")).slice(0, 200));
      return null;
    }
    const job = (await gr.json())?.sdGenerationJob as { generationId?: string; apiCreditCost?: number } | undefined;
    genId = job?.generationId;
    if (!genId) return null;
    // Tokens are charged once the job is accepted, whatever happens next.
    recordLeonardoSpend("leonardo-depth", job?.apiCreditCost);

    // 3. Poll
    while (Date.now() - start < MAX_WAIT_MS) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      const pr = await fetch(`${LEONARDO_API}/generations/${genId}`, { headers: H });
      if (!pr.ok) continue;
      const g = (await pr.json())?.generations_by_pk as { status?: string; generated_images?: Array<{ url?: string }> } | undefined;
      if (g?.status === "FAILED") return null;
      if (g?.status !== "COMPLETE") continue;
      const url = g.generated_images?.[0]?.url;
      if (!url) return null;
      const img = await fetch(url);
      if (!img.ok) return null;
      const buffer = Buffer.from(await img.arrayBuffer());
      if (buffer.length < 500) return null;
      devLog(`[leonardo-depth] ok ${width}x${height} tokens=${job?.apiCreditCost ?? "?"}`);
      return {
        buffer,
        contentType: img.headers.get("content-type") || "image/jpeg",
        engine: "leonardo-depth",
        // Prepaid tokens, no new money (decision 2 Dec). Tokens are logged by
        // recordLeonardoSpend; the USD cost tracked by creditManager stays 0.
        costUsd: 0,
        latencyMs: Date.now() - start,
      };
    }
    console.error("[leonardo-depth] timed out");
    return null;
  } catch (err) {
    console.error("[leonardo-depth] error:", err instanceof Error ? err.message : err);
    return null;
  } finally {
    void cleanup(key, initId, genId);
  }
};

/** Route registry entry. creditId = own id: free band, budget held by the token guard. */
export const LEONARDO_DEPTH_ENTRY: EngineEntry = {
  fn: leonardoDepthEngine,
  info: {
    id: "leonardo-depth",
    label: "Leonardo Depth (prepaid)",
    description: "Fallback 2 for 3D renders: Vision XL + Depth ControlNet, prepaid tokens only (12/render).",
    speed: "medium",
  },
  estimatedCostUsd: 0,
  available: () => isLeonardoDepthAvailable(),
};
