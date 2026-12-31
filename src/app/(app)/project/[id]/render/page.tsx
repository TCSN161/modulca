import RenderPage from "@/features/design/components/render/RenderPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.render");

export default function RenderRoute() {
  return <RenderPage />;
}
