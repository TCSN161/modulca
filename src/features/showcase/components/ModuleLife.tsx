import { useTranslations } from "next-intl";

/** Plan drawings, 3 × 2 cells of 24: a full square is there, a dashed one is added or taken away. */
const STEPS = [
  { id: "start", full: [[1, 1]], dashed: [] },
  { id: "add", full: [[1, 1]], dashed: [[2, 1], [1, 0]] },
  { id: "change", full: [[1, 1], [2, 1]], dashed: [[1, 0]] },
  { id: "move", full: [], dashed: [] },
] as const;

/** The module taken apart: floor, walls and roof lying on top of each other. */
const STACK = [14, 21, 28, 35, 42];

function LifeDrawing({ step }: { step: (typeof STEPS)[number] }) {
  return (
    <svg viewBox="0 0 80 56" className="mb-3 h-20 w-full text-brand-olive-700" aria-hidden="true">
      {step.full.map(([x, y]) => (
        <rect key={`${x}${y}`} x={x * 24 - 8} y={y * 24 + 4} width="24" height="24" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
      ))}
      {step.dashed.map(([x, y]) => (
        <g key={`${x}${y}`} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x={x * 24 - 8} y={y * 24 + 4} width="24" height="24" strokeDasharray="3 3" />
          <path d={`M${x * 24} ${y * 24 + 16}h8${step.id === "add" ? "m-4 -4v8" : ""}`} />
        </g>
      ))}
      {step.id === "move" && STACK.map((y) => <rect key={y} x="18" y={y} width="44" height="4" rx="1" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" />)}
    </svg>
  );
}

/**
 * A module can be added, taken away, moved or stored (Costin, 1 Jan 2027). Only when it is designed for that,
 * and nothing is built yet: the last line says so, next to the promise and not in small print elsewhere.
 */
export default function ModuleLife() {
  const t = useTranslations("showcase.why.life");
  return (
    <>
      <h3 className="mb-2 mt-12 text-xl font-bold tracking-heading text-brand-charcoal sm:text-2xl">{t("title")}</h3>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("text")}</p>
      <ol className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" data-testid="module-life">
        {STEPS.map((step) => (
          <li key={step.id} className="rounded-[12px] border border-brand-bone-300 bg-white p-4 sm:p-5">
            <LifeDrawing step={step} />
            <h4 className="mb-1 text-base font-bold text-brand-charcoal">{t(`${step.id}.title`)}</h4>
            <p className="text-sm leading-relaxed text-brand-gray">{t(`${step.id}.text`)}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-brand-charcoal">{t("limits")}</p>
    </>
  );
}
