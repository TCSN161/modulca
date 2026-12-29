"use client";

import Link from "next/link";
import { useUiText } from "@/i18n/useUiText";
import DesignHeader from "../shared/DesignHeader";
import MobileStepFooter from "../shared/MobileStepFooter";

/** Finalize with 0 modules: says so and leads to the Land step, where modules are placed. */
export default function FinalizeEmpty({ projectId }: { projectId: string }) {
  const tx = useUiText();
  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <DesignHeader activeStep={11} />
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 pb-32 md:pb-0">
        <div className="max-w-md text-center" data-testid="finalize-empty">
          <h1 className="mb-2 text-2xl font-bold text-brand-teal-800">{tx("Your project has no modules yet")}</h1>
          <p className="mb-6 text-gray-500">
            {tx("Place at least one module in the Land step. The summary and the estimated price will then appear here.")}
          </p>
          <Link
            href={`/project/${projectId}/land`}
            className="inline-block rounded-lg bg-brand-amber-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-amber-600"
          >
            {tx("Place modules")}
          </Link>
        </div>
      </div>
      <MobileStepFooter activeStep={11} />
    </div>
  );
}
