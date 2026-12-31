import P2PackagePage from "@/features/permit-package/components/P2PackagePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("system.titles.package");

export default function Page() {
  return <P2PackagePage />;
}
