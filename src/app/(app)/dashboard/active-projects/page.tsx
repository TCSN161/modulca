"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChooseActiveProjects } from "@/features/plan-limits/components/ChooseActiveProjects";

/** /dashboard/active-projects[?before=1] — "Alege proiectele active" (5.14). `before=1` = choose before a downgrade (promo email link). */
function Route() {
  const before = useSearchParams().get("before") === "1";
  return <ChooseActiveProjects beforeDowngrade={before} />;
}

export default function ActiveProjectsPage() {
  return (
    <Suspense fallback={null}>
      <Route />
    </Suspense>
  );
}
