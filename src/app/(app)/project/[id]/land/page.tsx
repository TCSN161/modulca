import { Suspense } from "react";
import LandDesigner from "@/features/land/components/LandDesigner";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.land");

export default function LandPage() {
  return (
    <Suspense>
      <LandDesigner />
    </Suspense>
  );
}
