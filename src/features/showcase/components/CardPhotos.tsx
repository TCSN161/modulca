"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "@/shared/components/SiteLink";
import { useSlides, type Slide } from "../useSlides";

const STEP_MS = 1800;
const ARROW =
  "absolute top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-xl leading-none text-white opacity-0 transition-opacity hover:bg-black/75 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white group-hover:opacity-100 sm:flex";

/**
 * The pictures on a card in the list. With the mouse on the card they change by
 * themselves and arrows appear; on a phone you swipe. Only the first picture is
 * loaded with the page. Nothing moves until the visitor reaches for the card.
 */
export default function CardPhotos({ slides, href, labels, priority }: {
  slides: Slide[];
  href: string;
  labels: { prev: string; next: string };
  priority: boolean;
}) {
  const { at, go, shown, swipe } = useSlides(slides.length);
  const [hover, setHover] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const ready = at === 0 || loaded === slides[at].src;

  useEffect(() => {
    if (!hover || !ready || slides.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => go(at + 1), STEP_MS);
    return () => clearTimeout(timer);
  });

  return (
    <div
      className="relative aspect-[4/3] touch-pan-y overflow-hidden bg-brand-bone-200"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={() => setHover(false)}
      {...swipe}
    >
      {/* The title below is the link for keyboard and screen readers */}
      <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
        {shown.map((i) => (
          <Image
            key={slides[i].src}
            src={slides[i].src}
            alt={i === at ? slides[i].alt : ""}
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            style={{ zIndex: i === at ? 1 : 0 }}
            priority={priority && i === 0}
            onLoad={() => setLoaded(slides[i].src)}
          />
        ))}
      </Link>
      <span className="pointer-events-none absolute left-2 top-2 z-10 max-w-[calc(100%-1rem)] rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white sm:px-2.5 sm:py-1 sm:text-[11px]">
        {slides[at].shortBadge ?? slides[at].badge}
      </span>
      {slides.length > 1 && (
        <>
          <button type="button" aria-label={labels.prev} onClick={() => go(at - 1)} className={`${ARROW} left-2`}>‹</button>
          <button type="button" aria-label={labels.next} onClick={() => go(at + 1)} className={`${ARROW} right-2`}>›</button>
          <span aria-hidden="true" data-testid="dots" className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex flex-wrap justify-center gap-1 px-3">
            {slides.map((s, i) => (
              <span key={s.src} className={`h-1.5 w-1.5 rounded-full shadow ${i === at ? "bg-white" : "bg-white/50"}`} />
            ))}
          </span>
        </>
      )}
    </div>
  );
}
