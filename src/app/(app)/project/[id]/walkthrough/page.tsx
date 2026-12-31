import WalkthroughPage from "@/features/design/components/walkthrough/WalkthroughPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.walkthrough");

export default function WalkthroughRoute() {
  return <WalkthroughPage />;
}
