import ConfigurePage from "@/features/design/components/configure/ConfigurePage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.configure");

export default function ConfigureRoute() {
  return <ConfigurePage />;
}
