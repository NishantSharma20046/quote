export default function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm motion-reduce:animate-none sm:flex-row sm:items-start sm:justify-between lg:h-[76px] lg:items-center lg:rounded-xl lg:px-4 lg:py-0"
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-5 w-3/4 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-100" />
      </div>
      <div className="h-7 w-24 shrink-0 rounded-full bg-slate-100 lg:h-8" />
    </div>
  );
}
