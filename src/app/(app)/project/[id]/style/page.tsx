import StylePage from "@/features/design/components/style/StylePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.style");

export default function StyleRoute() {
  return <StylePage />;
}
