import PreviewPage from "@/features/preview/components/PreviewPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.output");

export default function OutputPage() {
  return <PreviewPage />;
}
