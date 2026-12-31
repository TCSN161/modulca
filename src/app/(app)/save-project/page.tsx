import { pageTitle } from "@/i18n/pageTitle";
import SaveGuestProjectPage from "@/features/guest-project/components/SaveGuestProjectPage";

export const generateMetadata = pageTitle("system.titles.saveProject", { robots: { index: false } });

export default function Page() {
  return <SaveGuestProjectPage />;
}
