import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { galleriesOfSize, gallerySize } from "../galleries";
import { USE_GROUPS, sizeOf } from "../uses";
import LifeCard from "./LifeCard";
import OtherSizes from "./OtherSizes";
import UseCard, { USE_GRID } from "./UseCard";
import UseTabs from "./UseTabs";

/**
 * Home page: every example, grouped by the number of modules. The small cards
 * already turn through all the pictures of a model, so a large gallery card shows
 * only for a build without a small card: the closed office and the L-shaped house
 * (Costin, 29 Dec 2026). All galleries stay on "Concepte". The first group is open. A covered terrace counts as a
 * module everywhere, so the L-shaped house has its own group: five modules (Costin, 29 Dec 2026).
 */
export default function UseGroups() {
  const t = useTranslations("showcase");
  const fmt = useFormatter();

  const tabs = USE_GROUPS.map(({ modules, uses }) => {
    const galleries = galleriesOfSize(modules).filter((g) => !uses.some((u) => u.slug === g.use));
    const sizes = new Set([...uses.map(sizeOf), ...galleries.map(gallerySize)].map((s) => {
      return t("size.short", { width: fmt.number(s.widthM), depth: fmt.number(s.depthM), area: fmt.number(s.areaM2) });
    }));
    return {
      id: `m${modules}`,
      label: t("usesSection.tab", { count: modules }),
      count: t("usesSection.examples", { count: uses.length + galleries.length }),
      panel: (
        <>
          <p className="mb-4 text-sm font-semibold text-brand-charcoal">{fmt.list(sizes, { type: "disjunction" })}</p>
          {uses.length > 0 && (
            <div className={uses.length > 2 ? USE_GRID : "grid gap-4 sm:grid-cols-2 sm:gap-6"}>
              {uses.map((u) => <UseCard key={u.slug} use={u} />)}
            </div>
          )}
          {galleries.map((g) => <div key={g.slug} className="mt-4 sm:mt-6"><LifeCard gallery={g} /></div>)}
          <OtherSizes modules={modules} />
        </>
      ),
    };
  });

  return (
    <>
      <UseTabs tabs={tabs} label={t("usesSection.title")} />
      <PackageNote />
    </>
  );
}

/** Goes under any list of use cards: what the package line means, and what it does not promise. */
export function PackageNote() {
  const t = useTranslations("showcase");
  return (
    <p className="mt-6 max-w-4xl text-xs leading-relaxed text-brand-gray">
      {t("package.note")} {t("route.disclaimer")}{" "}
      <Link href="/contact" className="underline">{t("route.disclaimerLink")}</Link>
    </p>
  );
}
