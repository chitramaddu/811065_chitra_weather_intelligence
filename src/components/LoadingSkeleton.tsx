export function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading weather data">
      {/* Current Weather Skeleton */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="h-3.5 w-56 bg-slate-200 rounded" />
            <div className="h-8 w-44 bg-slate-200 rounded" />
            <div className="h-4 w-72 bg-slate-100 rounded" />
          </div>
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-xl bg-slate-100" />
            <div className="h-14 w-28 bg-slate-200 rounded" />
          </div>
        </div>
        <div className="border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 bg-slate-50/60">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-6 py-4 space-y-2">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-6 w-16 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Forecast Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
          >
            <div className="flex justify-between">
              <div className="space-y-1.5">
                <div className="h-4 w-12 bg-slate-200 rounded" />
                <div className="h-3 w-10 bg-slate-100 rounded" />
              </div>
              <div className="w-6 h-6 bg-slate-200 rounded-full" />
            </div>
            <div className="h-3 w-20 bg-slate-100 rounded" />
            <div className="h-5 w-16 bg-slate-200 rounded" />
          </div>
        ))}
      </div>

      {/* Chart Skeleton */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="h-5 w-64 bg-slate-200 rounded" />
        <div className="h-56 w-full bg-slate-100 rounded-lg" />
      </div>
    </div>
  );
}
