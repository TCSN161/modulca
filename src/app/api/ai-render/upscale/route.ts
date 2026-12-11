import { NextRequest, NextResponse } from "next/server";
import { prodiaUpscale, prodiaRemoveBackground } from "../engines/prodia";
import { getServerTier } from "@/shared/server/serverTier";
import { checkAndConsumeQuota, refundQuota, quotaExceededResponse } from "@/shared/server/quota";

import { devLog } from "@/shared/lib/devLog";
export const dynamic = "force-dynamic";

/**
 * POST /api/ai-render/upscale
 *
 * Upscale or enhance an existing render image.
 * Accepts base64 image in JSON body.
 *
 * Body: { image: string (base64), mode: "upscale" | "remove-bg" }
 * Returns: image/png
 *
 * Uses Prodia HypIR for upscaling, Prodia remove-background for bg removal.
 * Server tier + 1 render unit from the per-user quota (429 when exhausted;
 * refunded when Prodia returns nothing). No extra tier gate yet.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, mode = "upscale" } = body;

    if (!image) {
      return NextResponse.json({ error: "Missing 'image' field (base64)" }, { status: 400 });
    }

    const imageBuffer = Buffer.from(image, "base64");
    if (imageBuffer.length < 500) {
      return NextResponse.json({ error: "Image too small" }, { status: 400 });
    }

    // BUG-SEC-02: verified session decides; one render unit per upscale/remove-bg.
    const ctx = await getServerTier(req);
    const quota = await checkAndConsumeQuota(ctx, "render");
    if (!quota.allowed) return quotaExceededResponse(quota, req);

    devLog(`[upscale] Processing ${mode}, input: ${imageBuffer.length} bytes`);

    let result: { buffer: Buffer; contentType: string } | null = null;

    if (mode === "remove-bg") {
      result = await prodiaRemoveBackground(imageBuffer);
    } else {
      result = await prodiaUpscale(imageBuffer);
    }

    if (!result) {
      await refundQuota(ctx, "render", quota.source);
      return NextResponse.json(
        { error: `${mode} failed. Prodia may be unavailable.` },
        { status: 503 }
      );
    }

    devLog(`[upscale] Success: ${result.buffer.length} bytes`);

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": String(result.buffer.length),
        "X-AI-Engine": `prodia-${mode}`,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("[upscale] Error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
