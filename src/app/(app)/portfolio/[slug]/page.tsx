/**
 * Old showcase detail URLs. Those entries presented invented projects (with
 * certifications, build times, costs) as built, so they now lead to the
 * concepts list. The data layer stays in features/portfolio for real projects.
 */
import { redirect } from "next/navigation";
import { getAllPortfolioSlugs } from "@/features/portfolio/service";

export async function generateStaticParams() {
  const slugs = await getAllPortfolioSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default function PortfolioDetailPage() {
  redirect("/portfolio");
}
