"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LockedProjectView } from "@/features/plan-limits/components/LockedProjectView";

/** /dashboard/locked?id=… — read-only view of a locked project (5.14). Query param keeps it static-export safe. */
function LockedProjectRoute() {
  const id = useSearchParams().get("id") ?? "";
  return <LockedProjectView projectId={id} />;
}

export default function LockedProjectPage() {
  return (
    <Suspense fallback={null}>
      <LockedProjectRoute />
    </Suspense>
  );
}
