import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.architect");

export default function ArchitectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
