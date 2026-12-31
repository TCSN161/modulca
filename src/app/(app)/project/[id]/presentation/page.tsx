import PresentationPage from "@/features/presentation/components/PresentationPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.presentation");

export default function PresentationRoute() {
  return <PresentationPage />;
}
