import ProductsPage from "@/features/design/components/products/ProductsPage";
import { pageTitle } from "@/i18n/pageTitle";

export const generateMetadata = pageTitle("steps.products");

export default function ProductsRoute() {
  return <ProductsPage />;
}
