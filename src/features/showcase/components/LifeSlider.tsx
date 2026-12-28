"use client";

import Image from "next/image";
import type { KeyboardEvent } from "react";
import { useSlides, type Slide } from "../useSlides";

interface Props {
  /** One list per camera angle; arrows and swipes go through all of them. */
  sets: Slide[][];
  setLabels: string[];
  /** Small pictures underneath, to pick one directly (model page). */
  thumbs?: boolean;
  /** The picture is the first thing on the page. */
  priority?: boolean;
  sizes?: string;
  labels: { gallery: string; prev: string; next: string };
}

const ARROW =
  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Small gallery: swipe, arrows, the arrow keys or the small pictures. Only the
 * first picture is in the page at full size; every other one is requested when
 * the visitor gets to it.
 * Texts come from the server, as for UseTabs.
 */
export default function LifeSlider({ sets, setLabels, labels, thumbs = false, priority = false, sizes = "(max-width: 1024px) 100vw, 720px" }: Props) {
  const slides = sets.flat();
  const starts = sets.map((_, i) => sets.slice(0, i).flat().length);
  const { at, go, shown, swipe } = useSlides(slides.length);
  const currentSet = starts.filter((s) => s <= at).length - 1;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(at + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <div role="group" aria-label={labels.gallery} onKeyDown={onKeyDown}>
      <div
        className="relative aspect-video touch-pan-y overflow-hidden bg-brand-bone-200"
        {...swipe}
      >
        {shown.map((i) => (
          <Image
            key={slides[i].src}
            src={slides[i].src}
            alt={i === at ? slides[i].alt : ""}
            aria-hidden={i !== at}
            fill
            sizes={sizes}
            priority={priority && i === 0}
            className={slides[i].whole ? "bg-brand-bone-200 object-contain" : "object-cover"}
            style={{ zIndex: i === at ? 1 : 0 }}
          />
        ))}
        <span className="absolute left-2 top-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white sm:left-3 sm:top-3 sm:text-xs">
          {slides[at].badge}
        </span>
        {slides.length > 1 && (
          <>
            <button type="button" aria-label={labels.prev} onClick={() => go(at - 1)} className={`${ARROW} left-2`}>‹</button>
            <button type="button" aria-label={labels.next} onClick={() => go(at + 1)} className={`${ARROW} right-2`}>›</button>
          </>
        )}
        <span aria-live="polite" className="absolute bottom-2 right-2 z-10 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
          {[slides[at].caption, slides.length > 1 && `${at + 1} / ${slides.length}`].filter(Boolean).join(" · ")}
        </span>
      </div>
      {thumbs && slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-3" data-testid="thumbs">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              aria-label={slide.alt}
              aria-pressed={i === at}
              onClick={() => go(i)}
              className={`relative aspect-video w-24 shrink-0 overflow-hidden rounded-[8px] border-2 sm:w-28 ${i === at ? "border-brand-olive-700" : "border-transparent opacity-80 hover:opacity-100"}`}
            >
              <Image src={slide.src} alt="" fill sizes="112px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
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
