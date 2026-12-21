import { useTranslations } from "next-intl";

interface Props {
  /** Corner of the picture, e.g. "bottom-2 left-2" */
  className?: string;
}

/** The pill itself, for screens that pick their own language (presentation). The parent must be `relative`. */
export function AiImagePill({ text, className = "bottom-2 left-2" }: Props & { text: string }) {
  return (
    <span
      data-testid="ai-image-label"
      className={`pointer-events-none absolute z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white ${className}`}
    >
      {text}
    </span>
  );
}

/**
 * "Imagine generată cu AI" on top of a picture made with AI. Same look as the
 * "Concept render" pill on the public use cards.
 */
export default function AiImageLabel({ className }: Props) {
  const t = useTranslations("render");
  return <AiImagePill text={t("aiImage")} className={className} />;
}
