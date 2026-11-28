/**
 * Express render plan: one img2img request per camera preset, built only with
 * the Chat 5 public render contract (viewPrompt + renderRequest). engine "auto"
 * → null → the server img2img chain (cloudflare-klein first). No `tier` field:
 * the server derives it from the session (SEC-02).
 */
import { buildViewPrompt, summarizeModules } from "@/features/design/components/render/viewPrompt";
import { buildImg2ImgBody, sanitizePrompt, type Img2ImgBody } from "@/features/design/components/render/renderRequest";
import type { ExpressRenderView } from "./types";

export const EXPRESS_RENDER_SIZE = { width: 1024, height: 576 } as const;

export interface RenderPlanContext {
  moduleLabels: string[];
  /** Room shown by the interior preset (the living room in the MVP) */
  interiorRoomLabel: string;
  styleName: string;
  /** getTierConfig(tier).features.maxCostUsdPerImage; the server clamps it again */
  maxCostUsd: number;
  seedBase: string;
}

const LIGHTING: Record<ExpressRenderView, string> = {
  exterior: "soft daylight",
  overview: "soft daylight",
  interior: "warm natural",
};

export function buildExpressPrompt(view: ExpressRenderView, ctx: RenderPlanContext): string {
  return sanitizePrompt(
    buildViewPrompt({
      view,
      moduleLabels: ctx.moduleLabels,
      roomLabel: view === "interior" ? ctx.interiorRoomLabel : undefined,
      styleName: ctx.styleName,
      lighting: LIGHTING[view],
    }),
    true,
  );
}

export function buildExpressRenderBody(
  view: ExpressRenderView,
  ctx: RenderPlanContext,
  capture: { baseImage: string; controlImage?: string | null },
): Img2ImgBody {
  return buildImg2ImgBody({
    prompt: buildExpressPrompt(view, ctx),
    ...EXPRESS_RENDER_SIZE,
    seed: `${ctx.seedBase}-${view}`,
    engine: "auto",
    baseImage: capture.baseImage,
    controlImage: capture.controlImage ?? null,
    maxCostUsd: ctx.maxCostUsd,
  });
}

/**
 * Text → image body (no baseImage): used when the 3D scene cannot be captured
 * (no WebGL context, e.g. a Linux Chrome without GPU). POST /api/ai-render with
 * no baseImage runs the text2img chain. The prompt describes the picture
 * itself: the img2img "turn this 3D view into…" sentence means nothing here.
 */
export interface Txt2ImgBody {
  prompt: string;
  width: number;
  height: number;
  seed: string;
  engine: null;
  maxCostUsd: number;
}

export type ExpressRenderBody = Img2ImgBody | Txt2ImgBody;

export function buildExpressTextPrompt(view: ExpressRenderView, ctx: RenderPlanContext): string {
  const n = ctx.moduleLabels.length;
  const house = `a single-storey modular house (${n} module${n === 1 ? "" : "s"}: ${summarizeModules(ctx.moduleLabels)})`;
  const room = (ctx.interiorRoomLabel || "living room").toLowerCase();
  const sentence =
    view === "exterior"
      ? `Eye-level exterior photograph of ${house}, flat roof, large windows, garden around it.`
      : view === "overview"
        ? `Aerial three-quarter view of ${house} on its plot, flat roof, garden around it.`
        : `Interior photograph of the ${room} of a modular house, furnished, wide angle.`;
  return sanitizePrompt(
    `${sentence} ${ctx.styleName} design style, ${LIGHTING[view]} lighting, photorealistic, architectural photography`,
    true,
  );
}

export function buildExpressTextBody(view: ExpressRenderView, ctx: RenderPlanContext): Txt2ImgBody {
  return {
    prompt: buildExpressTextPrompt(view, ctx),
    ...EXPRESS_RENDER_SIZE,
    seed: `${ctx.seedBase}-${view}`,
    engine: null,
    maxCostUsd: ctx.maxCostUsd,
  };
}
