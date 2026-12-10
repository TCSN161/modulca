"use client";

/**
 * 5.20 E3: the Walkthrough step offers the walking mode of the 3D viewer.
 * Nothing is removed here; auto tour, VR and the quality presets stay.
 */
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function WalkInViewerBanner({ projectId }: { projectId: string }) {
  const t = useTranslations("viewer3d.walk");
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 border-b border-gray-200 bg-brand-amber-50 px-3 py-2 text-center">
      <span className="text-xs text-gray-700">{t("bannerText")}</span>
      <Link
        href={`/project/${projectId}/visualize?view=walk`}
        className="rounded-full bg-brand-teal-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-teal-700"
      >
        {t("bannerCta")}
      </Link>
    </div>
  );
}
