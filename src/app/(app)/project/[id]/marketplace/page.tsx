import MarketplacePage from "@/features/marketplace/components/MarketplacePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.choose");

export default function Page() {
  return <MarketplacePage />;
}
