"use client";

import { useEffect, useRef } from "react";
import Link from "@/shared/components/SiteLink";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/utils/cn";
import { useProjectId } from "@/shared/hooks/useProjectId";
import StepHelp from "./StepHelp";

/** Step slugs — used to build dynamic hrefs; names come from messages `steps.<slug>` */
const STEP_SLUGS = [
  { slug: "choose" },
  { slug: "land" },
  { slug: "design" },
  { slug: "output" },
  { slug: "style" },
  { slug: "configure" },
  { slug: "visualize" },
  { slug: "render" },
  { slug: "technical" },
  { slug: "walkthrough" },
  { slug: "products" },
  { slug: "finalize" },
  { slug: "presentation" },
  { slug: "architect" },
];

interface StepNavProps {
  /** Zero-based index of the active step */
  activeStep: number;
}

export default function StepNav({ activeStep }: StepNavProps) {
  const projectId = useProjectId();
  const t = useTranslations("steps");
  const bar = useRef<HTMLElement>(null);

  // The bar scrolls sideways on most screens: bring the active step into its middle,
  // again when the width changes (the buttons on the right appear after loading).
  useEffect(() => {
    const nav = bar.current;
    const active = nav?.querySelector<HTMLElement>("[aria-current=step]");
    if (!nav || !active) return;
    const center = () => {
      const n = nav.getBoundingClientRect();
      const a = active.getBoundingClientRect();
      nav.scrollLeft += a.left + a.width / 2 - (n.left + n.width / 2);
    };
    center();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(center);
    watch.observe(nav);
    return () => watch.disconnect();
  }, [activeStep]);

  return (
    <>
      <nav ref={bar} className="flex-1 overflow-x-auto mx-1 md:mx-4 scrollbar-none">
        <div className="flex items-center gap-1 md:gap-1 min-w-max md:justify-center">
          {STEP_SLUGS.map((step, i) => (
            <Link
              key={step.slug}
              aria-current={i === activeStep ? "step" : undefined}
              href={`/project/${projectId}/${step.slug}`}
              className={cn(
                "font-semibold uppercase transition-colors whitespace-nowrap rounded-md inline-flex items-center",
                // Mobile: bigger touch targets (min 32px height)
                "text-[11px] px-2 py-1.5 min-h-[32px]",
                // Desktop
                "md:text-[10px] md:px-1.5 md:py-1.5 md:min-h-0 md:tracking-[0.05em]",
                i === activeStep
                  ? "text-brand-olive-700 bg-brand-olive-100 border-b-2 border-brand-olive-700"
                  : i < activeStep
                    ? "text-brand-charcoal hover:text-brand-olive-700 hover:bg-brand-olive-50"
                    : "text-brand-gray/50 hover:text-brand-gray",
              )}
            >
              {/* Mobile: number + label for nearby steps */}
              <span className="md:hidden flex items-center gap-0.5">
                <span>{i + 1}</span>
                {i === activeStep && (
                  <span className="text-[9px] ml-0.5">{t(step.slug)}</span>
                )}
              </span>
              {/* Desktop: full label */}
              <span className="hidden md:inline">{i + 1}. {t(step.slug)}</span>
            </Link>
          ))}
        </div>
      </nav>
      <StepHelp />
    </>
  );
}

export { STEP_SLUGS };
