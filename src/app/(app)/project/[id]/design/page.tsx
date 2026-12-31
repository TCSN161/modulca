import LayoutDesigner from "@/features/design/components/LayoutDesigner";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.design");

export default function DesignPage() {
  return <LayoutDesigner />;
}
