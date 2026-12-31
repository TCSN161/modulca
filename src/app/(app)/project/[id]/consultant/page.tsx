import ConsultantChat from "@/features/consultant/components/ConsultantChat";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("system.titles.consultant");

export default function Page() {
  return <ConsultantChat />;
}
