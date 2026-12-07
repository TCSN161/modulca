/** Small project thumbnail: the saved image when there is one, else the module-grid placeholder the dashboard uses. */
export function ProjectThumb({ src, modules, locked = false, size = "h-14 w-14" }: {
  src?: string | null;
  modules: number;
  locked?: boolean;
  size?: string;
}) {
  return (
    <div className={`relative ${size} flex-shrink-0 rounded-[10px] overflow-hidden bg-gradient-to-br from-brand-olive-100 to-brand-bone-200 flex items-center justify-center`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className={`h-full w-full object-cover ${locked ? "grayscale opacity-70" : ""}`} />
      ) : (
        <div className={`grid grid-cols-2 gap-0.5 ${locked ? "opacity-50" : ""}`}>
          {Array.from({ length: Math.max(1, Math.min(modules, 4)) }).map((_, i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-sm bg-brand-olive-400/50" />
          ))}
        </div>
      )}
      {locked && (
        <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full bg-brand-charcoal/80 flex items-center justify-center" aria-hidden="true">
          <LockIcon className="w-3 h-3 text-white" />
        </span>
      )}
    </div>
  );
}

export function LockIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}
