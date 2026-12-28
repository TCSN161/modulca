"use client";

/**
 * 5.20 E2: the views saved in the 3D viewer, in the Render step. Open one: the
 * scene is drawn again with the saved camera, and that exact frame is rendered
 * in 2–4 variants. Projects without saved views see nothing new.
 */
import { useCallback, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { downloadAiImage } from "@/shared/lib/aiImageStamp";
import { useAuthStore } from "@/features/auth/store";
import { useModuleText } from "@/i18n/useModuleText";
import { useDesignStore } from "../../store";
import { getStyleDirection } from "../../styles";
import { facadeColor, FACADE_COLORS, type SavedView } from "../../viewerPrefs";
import { buildHouse } from "../viewer/houseModel";
import type { ViewerCapture } from "../viewer/ViewerCanvas";
import AiImageLabel from "@/shared/components/AiImageLabel";
import RenderEngineBadge from "./RenderEngineBadge";
import type { RenderResolution } from "./renderConstants";
import { RENDER_RESOLUTIONS } from "./renderConstants";
import { savedViewPrompt, savedViewSize, VARIANT_CHOICES } from "./savedViewRequest";
import { useSavedViewRender } from "./useSavedViewRender";

const ViewerCanvas = dynamic(() => import("../viewer/ViewerCanvas"), { ssr: false });

export default function SavedViewsPanel({ projectId, resolution }: { projectId: string; resolution: RenderResolution }) {
  const t = useTranslations("viewer3d");
  const locale = useLocale();
  const { roomLabel } = useModuleText();
  const modules = useDesignStore((s) => s.modules);
  const prefs = useDesignStore((s) => s.viewerPrefs);
  const styleDirection = useDesignStore((s) => s.styleDirection);
  const remove = useDesignStore((s) => s.removeViewForRender);
  const structureAllowed = useAuthStore((s) => s.canAccess("structureView"));
  const canRender = useAuthStore((s) => s.canUseMonthlyRender().allowed);

  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [count, setCount] = useState<number>(VARIANT_CHOICES[0]);
  const capture = useRef<ViewerCapture | null>(null);
  const { variants, progress, error, running, render, reset } = useSavedViewRender(projectId);

  const house = useMemo(() => buildHouse(modules), [modules]);
  const views = prefs.savedViews ?? [];
  const open = views.find((v) => v.id === openId) ?? null;
  const onReady = useCallback((c: ViewerCapture) => {
    capture.current = c;
  }, []);

  if (views.length === 0 || house.length === 0) return null;

  const roomOf = (v: SavedView) => house.find((h) => h.key === v.room)?.module;
  const title = (v: SavedView) => {
    const room = v.view === "rooms" ? roomOf(v) : undefined;
    const detail =
      v.view === "facade" && v.side ? t(`side.${v.side}`)
        : v.view === "section" && v.axis ? `${v.axis}-${v.axis}`
          : room ? roomLabel(room.moduleType, room.label) : "";
    return detail ? `${t(`view.${v.view}`)} · ${detail}` : t(`view.${v.view}`);
  };
  const locked = (v: SavedView) => v.view === "structure" && !structureAllowed;

  const select = (id: string | null) => {
    if (running) return;
    capture.current = null;
    reset();
    setConfirmId(null);
    setOpenId(id);
  };

  const generate = () => {
    const frame = capture.current?.image();
    if (!frame || !open) return;
    const room = roomOf(open);
    const facade = FACADE_COLORS.find((f) => f.color === facadeColor(prefs.facade))!.id;
    void render({
      frame,
      count,
      ...savedViewSize(open, Math.max(RENDER_RESOLUTIONS[resolution].width, RENDER_RESOLUTIONS[resolution].height)),
      prompt: savedViewPrompt({
        view: open.view,
        moduleLabels: modules.map((m) => m.label.replace(/\d+$/, "")),
        roomLabel: room?.moduleType,
        styleName: (styleDirection && getStyleDirection(styleDirection)?.label) || "modern",
        facade,
      }),
      label: title(open),
      moduleType: (room ?? modules[0]).moduleType,
    });
  };

  const [w, h] = open?.size ?? [16, 9];

  return (
    <section className="mx-auto w-full rounded-2xl border border-gray-200 bg-white p-3" style={{ maxWidth: 800 }} data-testid="saved-views">
      <h3 className="mb-2 text-[10px] font-bold uppercase text-gray-500">
        {t("saved3d.title")} ({views.length})
      </h3>
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {[...views].reverse().map((v) => (
          <li key={v.id} className="w-32 shrink-0">
            <button
              onClick={() => select(openId === v.id ? null : v.id)}
              aria-pressed={openId === v.id}
              disabled={running}
              className={`block h-20 w-full overflow-hidden rounded-lg border-2 bg-[#f6f5f1] ${openId === v.id ? "border-brand-amber-500" : "border-gray-100"}`}
            >
              {v.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.thumb} alt={title(v)} className="h-full w-full object-contain" />
              ) : (
                <span className="text-[10px] text-gray-400">{title(v)}</span>
              )}
            </button>
            <p className="mt-0.5 truncate text-[10px] text-gray-600">{title(v)}{locked(v) ? " 🔒" : ""}</p>
            {confirmId === v.id ? (
              <button
                onClick={() => {
                  if (openId === v.id) select(null);
                  remove(v.id);
                }}
                className="text-[10px] font-semibold text-red-600 underline"
              >
                {t("saved3d.confirmDelete")}
              </button>
            ) : (
              <button onClick={() => setConfirmId(v.id)} disabled={running} className="text-[10px] text-gray-400 underline hover:text-red-600">
                {t("saved3d.delete")}
              </button>
            )}
          </li>
        ))}
      </ul>

      {open && !locked(open) && (
        <div className="mt-3">
          <div className="relative mx-auto overflow-hidden rounded-xl border border-gray-100" style={{ aspectRatio: `${w} / ${h}`, maxHeight: 460, maxWidth: "100%" }}>
            <ViewerCanvas
              key={open.id}
              saved={open}
              house={house}
              view={open.view}
              side={open.side ?? "south"}
              axis={open.axis ?? "A"}
              roomKey={open.room ?? null}
              fullHeight={!!open.fullHeight}
              panels={!!open.panels}
              boards={open.boards ?? true}
              facade={facadeColor(prefs.facade)}
              resetNonce={0}
              onReady={onReady}
            />
          </div>
          <p className="mt-1 text-center text-[10px] text-gray-400">{t("saved3d.previewNote")}</p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-gray-500">{t("saved3d.variants")}</span>
            {VARIANT_CHOICES.map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                aria-pressed={count === n}
                disabled={running}
                className={`h-8 w-8 rounded-full text-xs font-semibold ${count === n ? "bg-brand-teal-800 text-white" : "border border-gray-200 text-gray-600"}`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={generate}
              disabled={running || !canRender}
              className="rounded-full bg-brand-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-amber-600 disabled:opacity-50"
            >
              {progress ? t("saved3d.rendering", { done: progress.done + 1, total: progress.total }) : t("saved3d.render", { count })}
            </button>
          </div>
          <p className="mt-1 text-center text-[10px] text-gray-400">{t("saved3d.usesRenders", { count })}</p>

          {(error === "quota" || !canRender) && <p role="alert" className="mt-2 text-center text-xs text-red-600">{t("saved3d.quota")}</p>}
          {error && error !== "quota" && <p role="alert" className="mt-2 text-center text-xs text-red-600">{error.message}</p>}

          {variants.length > 0 && (
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="saved-view-variants">
              {variants.map((v, i) => (
                <li key={v.url}>
                  <a
                    href={v.url}
                    download={`modulca-${open.view}-${i + 1}.jpg`}
                    title={t("saved3d.download")}
                    className="relative block"
                    onClick={(e) => {
                      // Save a copy with the visible AI mark; the plain link stays as fallback without JS
                      e.preventDefault();
                      downloadAiImage(v.url, `modulca-${open.view}-${i + 1}.jpg`, locale).catch(() => window.open(v.url, "_blank", "noopener"));
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.url} alt={`${title(open)} ${i + 1}`} className="w-full rounded-lg" />
                    <AiImageLabel />
                  </a>
                  <RenderEngineBadge className="mt-0.5 text-center text-[10px] text-gray-500" engine={v.meta.engine} fallbackFrom={v.meta.fallbackFrom} baseNotKept={v.meta.baseNotKept} />
                  <p className="text-center text-[10px] text-gray-400">{t(`saved3d.stored.${v.stored}`)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
