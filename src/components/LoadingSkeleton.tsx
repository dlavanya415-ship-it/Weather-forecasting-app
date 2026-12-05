import type { AtmosphereTheme } from '../types/weather';

interface LoadingSkeletonProps {
  theme: AtmosphereTheme;
}

export function LoadingSkeleton({ theme }: LoadingSkeletonProps) {
  const pulse = theme.isDarkSurface ? 'bg-slate-800' : 'bg-slate-200/80';

  return (
    <div aria-busy="true" aria-label="Loading forecast" className="space-y-6 animate-pulse">
      {/* Hero Skeleton */}
      <div className={`rounded-2xl border p-6 sm:p-8 ${theme.surfaceBg} ${theme.borderColor}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2.5">
            <div className={`h-7 w-44 rounded-lg ${pulse}`} />
            <div className={`h-4 w-56 rounded-md ${pulse}`} />
          </div>
          <div className={`h-10 w-36 rounded-lg ${pulse}`} />
        </div>
        <div className="mt-8 flex items-center gap-6">
          <div className={`w-24 h-24 rounded-2xl ${pulse}`} />
          <div className="space-y-3">
            <div className={`h-14 w-32 rounded-xl ${pulse}`} />
            <div className={`h-5 w-40 rounded-md ${pulse}`} />
          </div>
        </div>
      </div>

      {/* Two-Column Forecast Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className={`rounded-2xl border p-6 h-48 ${theme.surfaceBg} ${theme.borderColor}`}>
            <div className={`h-4 w-28 rounded ${pulse} mb-5`} />
            <div className="grid grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className={`h-24 rounded-xl ${pulse}`} />
              ))}
            </div>
          </div>

          <div className={`rounded-2xl border p-6 h-64 ${theme.surfaceBg} ${theme.borderColor}`}>
            <div className={`h-4 w-32 rounded ${pulse} mb-4`} />
            <div className={`h-44 w-full rounded-xl ${pulse}`} />
          </div>
        </div>

        <div className={`lg:col-span-5 rounded-2xl border p-6 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className={`h-4 w-32 rounded ${pulse} mb-5`} />
          <div className="space-y-4">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className={`h-9 w-full rounded-lg ${pulse}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Metrics Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border p-5 h-36 ${theme.surfaceBg} ${theme.borderColor}`}
          >
            <div className={`h-3.5 w-24 rounded ${pulse} mb-4`} />
            <div className={`h-8 w-20 rounded ${pulse} mb-3`} />
            <div className={`h-3 w-36 rounded ${pulse}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
