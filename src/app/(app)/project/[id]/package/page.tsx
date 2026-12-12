import QuoteRequest from "@/features/leads/components/QuoteRequest";
import P2PackagePage from "@/features/permit-package/components/P2PackagePage";

export default function Page() {
  return (
    <div className="bg-gray-50">
      <P2PackagePage />
      <div className="mx-auto max-w-3xl px-4 pb-24">
        <QuoteRequest />
      </div>
    </div>
  );
}
