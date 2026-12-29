"use client";

import { useEffect, useRef, useState } from "react";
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
  /** The page has no visible main title: the step name becomes the page's h1. */
  heading?: boolean;
}

const Arrow = ({ back }: { back?: boolean }) => (
  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d={back ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
  </svg>
);

/**
 * Where you are, in large type, with the neighbouring steps left and right (1.10, asked by Costin:
 * fourteen small names in a row did not fit any screen). The middle opens the list of all steps.
 * On phones the neighbours are in MobileStepFooter.
 */
export default function StepNav({ activeStep, heading }: StepNavProps) {
  const projectId = useProjectId();
  const t = useTranslations("steps");
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const href = (i: number) => `/project/${projectId}/${STEP_SLUGS[i].slug}`;
  const name = t(STEP_SLUGS[activeStep].slug);
  const Name = heading ? "h1" : "span";

  const neighbour = (i: number, back: boolean) =>
    STEP_SLUGS[i] ? (
      <Link
        href={href(i)}
        aria-label={t(back ? "previousStep" : "nextStep", { name: t(STEP_SLUGS[i].slug) })}
        className={cn(
          "hidden h-10 min-w-0 flex-1 basis-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-brand-gray transition-colors hover:bg-brand-olive-50 hover:text-brand-olive-700 md:flex",
          back && "justify-end",
        )}
      >
        {back && <Arrow back />}
        <span className="hidden truncate lg:inline">{t(STEP_SLUGS[i].slug)}</span>
        {!back && <Arrow />}
      </Link>
    ) : (
      <span className="hidden flex-1 basis-0 md:block" />
    );

  return (
    <>
      <nav ref={nav} aria-label={t("allSteps")} className="relative mx-1 flex min-w-0 flex-1 items-center justify-center gap-1 md:mx-4 md:gap-2">
        {neighbour(activeStep - 1, true)}
        <button
          ref={button}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          title={t("allSteps")}
          data-testid="step-current"
          className="flex h-10 min-w-0 items-center gap-1.5 rounded-lg bg-brand-olive-100 px-2.5 text-brand-olive-700 transition-colors hover:bg-brand-olive-50 md:gap-2 md:px-4"
        >
          <span className="shrink-0 text-xs font-semibold tabular-nums">
            {activeStep + 1}<span className="hidden font-normal sm:inline">/{STEP_SLUGS.length}</span>
          </span>
          <Name className="truncate text-[15px] font-bold md:text-lg">{name}</Name>
          <svg className={cn("h-3.5 w-3.5 shrink-0 transition-transform", open && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {neighbour(activeStep + 1, false)}

        <ol
          hidden={!open}
          data-testid="step-list"
          className={cn(
            "z-[70] max-h-[70vh] gap-1 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl",
            // the phone header is narrow between the logo and the button: use the whole screen
            "fixed inset-x-3 top-16 grid-cols-2 md:absolute md:inset-x-auto md:left-1/2 md:top-12 md:w-[26rem] md:-translate-x-1/2",
            open && "grid",
          )}
        >
          {STEP_SLUGS.map((step, i) => (
            <li key={step.slug}>
              <Link
                href={href(i)}
                aria-current={i === activeStep ? "step" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm md:min-h-[40px]",
                  i === activeStep
                    ? "bg-brand-olive-100 font-bold text-brand-olive-700"
                    : "text-brand-charcoal hover:bg-brand-olive-50",
                )}
              >
                <span className="w-5 shrink-0 text-right text-xs tabular-nums text-brand-gray">{i + 1}</span>
                {t(step.slug)}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <StepHelp />
    </>
  );
}

export { STEP_SLUGS };
