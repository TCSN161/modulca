import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { findGallery, galleriesOfSize } from "../galleries";
import { USE_GROUPS, sizeOf } from "../uses";
import LifeCard from "./LifeCard";
import UseCard, { USE_GRID } from "./UseCard";
import UseTabs from "./UseTabs";

/**
 * Home page: every example, grouped by the number of modules, then the AI
 * gallery of that size. The first group is open. The L-shaped house comes right
 * after the groups, outside the tabs, so that nobody misses it.
 */
export default function UseGroups() {
  const t = useTranslations("showcase");
  const fmt = useFormatter();
  const house = findGallery("l-house");

  const tabs = USE_GROUPS.map(({ modules, uses }) => {
    const sizes = new Set(uses.map((u) => {
      const s = sizeOf(u);
      return t("size.short", { width: fmt.number(s.widthM), depth: fmt.number(s.depthM), area: fmt.number(s.areaM2) });
    }));
    const galleries = galleriesOfSize(modules);
    return {
      id: `m${modules}`,
      label: t("usesSection.tab", { count: modules }),
      count: t("usesSection.examples", { count: uses.length + galleries.filter((g) => !uses.some((u) => u.slug === g.use)).length }),
      panel: (
        <>
          <p className="mb-4 text-sm font-semibold text-brand-charcoal">{fmt.list(sizes, { type: "disjunction" })}</p>
          <div className={uses.length > 2 ? USE_GRID : "grid gap-4 sm:grid-cols-2 sm:gap-6"}>
            {uses.map((u) => <UseCard key={u.slug} use={u} />)}
          </div>
          {galleries.map((g) => <div key={g.slug} className="mt-4 sm:mt-6"><LifeCard gallery={g} /></div>)}
        </>
      ),
    };
  });

  return (
    <>
      <UseTabs tabs={tabs} label={t("usesSection.title")} />
      {house && <div className="mt-8 sm:mt-10"><LifeCard gallery={house} /></div>}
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
