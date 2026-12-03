/**
 * 1.10: neutral placeholder a design step shows while useProjectReady() is
 * false, so a direct page load never flashes "No modules configured yet".
 * No text: it lasts about a second and needs no translation.
 */
export default function StepSkeleton() {
  return (
    <div className="flex h-screen" role="status" aria-busy="true" data-testid="step-skeleton">
      <div className="hidden w-72 shrink-0 space-y-3 border-r border-gray-100 p-4 md:block">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-8 rounded bg-gray-100 animate-pulse" />
        ))}
      </div>
      <div className="flex flex-1 items-center justify-center bg-gray-50 p-8">
        <div className="aspect-[16/9] w-full max-w-4xl rounded-lg bg-gray-200 animate-pulse" />
      </div>
    </div>
  );
}
