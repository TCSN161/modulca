import { useRef, useState, type TouchEvent } from "react";

export interface Slide {
  src: string;
  alt: string;
  /** The label on the picture: AI image or concept render. */
  badge: string;
  /** Shorter label for small cards. */
  shortBadge?: string;
  /** Show the whole picture in the wide frame (the 4:3 concept renders would lose the roof). */
  whole?: boolean;
  caption?: string;
}

/** Which picture is on, which one was before it, and the swipe that changes it. */
export function useSlides(count: number) {
  const [{ at, before }, setView] = useState<{ at: number; before: number | null }>({ at: 0, before: null });
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = (to: number) => {
    const next = (to + count) % count;
    setView((v) => (next === v.at ? v : { at: next, before: v.at }));
  };

  return {
    at,
    go,
    // The picture before stays underneath until the new one has loaded.
    shown: before === null ? [at] : [before, at],
    swipe: {
      onTouchStart: (e: TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; },
      onTouchEnd: (e: TouchEvent) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
      },
    },
  };
}
