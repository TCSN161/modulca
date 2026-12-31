import VisualizePage from "@/features/design/components/visualize/VisualizePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.visualize");

export default function VisualizeRoute() {
  return <VisualizePage />;
}
