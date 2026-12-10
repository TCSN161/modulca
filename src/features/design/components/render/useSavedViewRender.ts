"use client";

/**
 * 5.20 E2: render one saved view in several seed variants, one request each.
 * Same limits as the normal render: monthly quota checked before every request,
 * counted only on success (BUG-ST04), plan blocks reported, results saved to
 * the project (BUG-ST36).
 */
import { useCallback, useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/store";
import { getTierConfig } from "@/features/auth/types";
import { authHeaders } from "@/shared/lib/authHeaders";
import { planBlockFromRender } from "@/features/plan-limits/errors";
import { usePlanBlockStore } from "@/features/plan-limits/blockStore";
import type { SavedRender } from "../../store";
import { persistSavedRender } from "../../renderPersistence";
import { isCloudProjectId } from "../../renderSync";
import { engineMetaFromHeaders, type EngineMeta } from "./engineMeta";
import { BASE_IMAGE_QUALITY, STORED_RENDER_MAX_SIDE, toJpegDataUrl } from "./renderImage";
import { buildImg2ImgBody, sanitizePrompt } from "./renderRequest";
import { SAVED_VIEW_ENGINE } from "./savedViewRequest";
import { readApiError } from "./useRenderEngine";

export interface Variant {
  url: string;
  meta: EngineMeta;
  stored: "saved" | "limit" | "error";
}

export interface VariantJob {
  /** PNG data URI of the saved view as drawn now. */
  frame: string;
  prompt: string;
  width: number;
  height: number;
  count: number;
  label: string;
  moduleType: string;
}

export type VariantError = "quota" | { message: string };

export function useSavedViewRender(projectId: string) {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<VariantError | null>(null);
  /** Bumped by reset(): a running job drops its result when the view changes. */
  const run = useRef(0);
  const busy = useRef(false);

  const reset = useCallback(() => {
    run.current += 1;
    setVariants([]);
    setProgress(null);
    setError(null);
  }, []);

  const render = useCallback(async (job: VariantJob) => {
    if (busy.current) return;
    busy.current = true;
    const mine = ++run.current;
    setVariants([]);
    setError(null);
    try {
      const baseImage = await toJpegDataUrl(job.frame, STORED_RENDER_MAX_SIDE, BASE_IMAGE_QUALITY);
      const firstSeed = Date.now() % 1_000_000_000;
      for (let i = 0; i < job.count; i++) {
        if (run.current !== mine) return;
        const auth = useAuthStore.getState();
        if (!auth.canUseMonthlyRender().allowed) {
          setError("quota");
          return;
        }
        setProgress({ done: i, total: job.count });
        const body = buildImg2ImgBody({
          prompt: sanitizePrompt(job.prompt, true),
          width: job.width,
          height: job.height,
          seed: String(firstSeed + i * 7919),
          engine: SAVED_VIEW_ENGINE,
          baseImage,
          maxCostUsd: getTierConfig(auth.userTier).features.maxCostUsdPerImage,
        });
        const response = await fetch("/api/ai-render", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ ...body, ...(isCloudProjectId(projectId) ? { projectId } : {}) }),
          signal: AbortSignal.timeout(90_000),
        });
        if (!response.ok) {
          const err = await readApiError(response);
          const block = planBlockFromRender(response.status, err.code);
          if (block) usePlanBlockStore.getState().report(block, projectId);
          if (run.current === mine) setError({ message: err.message });
          return;
        }
        const blob = await response.blob();
        if (!blob.type.startsWith("image/") || blob.size < 500) throw new Error("empty image");
        void auth.incrementMonthlyRenders();

        const meta = engineMetaFromHeaders(response.headers, { requestedEngine: SAVED_VIEW_ENGINE, hadBaseImage: true });
        const url = URL.createObjectURL(blob);
        const render: SavedRender = {
          id: `render-${Date.now()}`,
          imageUrl: url,
          label: `${job.label} ${i + 1}`,
          engine: meta.engine,
          moduleType: job.moduleType,
          createdAt: new Date().toISOString(),
          prompt: job.prompt,
          mode: "img2img",
          baseSource: "scene",
          resolution: `${job.width}x${job.height}`,
          fallbackFrom: meta.fallbackFrom.length ? meta.fallbackFrom : undefined,
        };
        const stored = await persistSavedRender(render, projectId);
        if (run.current !== mine) return;
        setVariants((list) => [...list, { url, meta, stored: stored.ok ? "saved" : stored.reason }]);
      }
    } catch (err) {
      console.error("[saved view render]", err);
      if (run.current === mine) setError({ message: err instanceof Error ? err.message : String(err) });
    } finally {
      busy.current = false;
      if (run.current === mine) setProgress(null);
    }
  }, [projectId]);

  return { variants, progress, error, running: progress !== null, render, reset };
}
