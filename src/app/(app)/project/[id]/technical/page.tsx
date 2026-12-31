import TechnicalPage from "@/features/design/components/technical/TechnicalPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.technical");

export default function TechnicalRoute() {
  return <TechnicalPage />;
}
