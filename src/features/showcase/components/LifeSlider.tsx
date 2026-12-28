"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

export interface Slide { src: string; alt: string; caption: string }

interface Props {
  /** One list per camera angle; arrows and swipes go through all of them. */
  sets: Slide[][];
  setLabels: string[];
  /** The AI label, always on the picture. */
  badge: string;
  labels: { gallery: string; prev: string; next: string };
}

const ARROW =
  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Small gallery: swipe, arrows or the arrow keys. Only the first picture is in
 * the page; every other one is requested when the visitor gets to it.
 * Texts come from the server, as for UseTabs.
 */
export default function LifeSlider({ sets, setLabels, badge, labels }: Props) {
  const slides = sets.flat();
  const starts = sets.map((_, i) => sets.slice(0, i).flat().length);
  const [{ at, before }, setView] = useState<{ at: number; before: number | null }>({ at: 0, before: null });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const currentSet = starts.filter((s) => s <= at).length - 1;

  const go = (to: number) => {
    const next = (to + slides.length) % slides.length;
    if (next !== at) setView({ at: next, before: at });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(at + (e.key === "ArrowRight" ? 1 : -1));
  };
  const onTouchStart = (e: TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
  };

  // The picture before stays underneath until the new one has loaded.
  const shown = before === null ? [at] : [before, at];

  return (
    <div role="group" aria-label={labels.gallery} onKeyDown={onKeyDown}>
      <div
        className="relative aspect-video touch-pan-y overflow-hidden bg-brand-bone-200"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {shown.map((i) => (
          <Image
            key={slides[i].src}
            src={slides[i].src}
            alt={i === at ? slides[i].alt : ""}
            aria-hidden={i !== at}
            fill
            sizes="(max-width: 1024px) 100vw, 720px"
            className="object-cover"
            style={{ zIndex: i === at ? 1 : 0 }}
          />
        ))}
        <span className="absolute left-2 top-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white sm:left-3 sm:top-3 sm:text-xs">
          {badge}
        </span>
        {slides.length > 1 && (
          <>
            <button type="button" aria-label={labels.prev} onClick={() => go(at - 1)} className={`${ARROW} left-2`}>‹</button>
            <button type="button" aria-label={labels.next} onClick={() => go(at + 1)} className={`${ARROW} right-2`}>›</button>
          </>
        )}
        <span aria-live="polite" className="absolute bottom-2 right-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
          {slides[at].caption}{slides.length > 1 && ` · ${at + 1} / ${slides.length}`}
        </span>
      </div>
      {sets.length > 1 && (
        <div className="flex gap-2 px-4 pt-3 lg:pb-3">
          {setLabels.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === currentSet}
              onClick={() => go(starts[i])}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold ${
                i === currentSet ? "border-brand-olive-700 bg-brand-olive-700 text-white" : "border-brand-bone-400 bg-white text-brand-charcoal"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
