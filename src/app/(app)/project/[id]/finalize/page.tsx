import FinalizePage from "@/features/design/components/finalize/FinalizePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.finalize");

export default function Page() {
  return <FinalizePage />;
}
