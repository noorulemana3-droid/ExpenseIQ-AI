/**
 * Skeleton loaders for ExpenseIQ — shown while Dashboard / Analytics load.
 */

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-8 w-48 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-72 max-w-full rounded-lg" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="skeleton-shimmer h-24 rounded-2xl" />
        <div className="skeleton-shimmer h-24 rounded-2xl" />
        <div className="skeleton-shimmer h-24 rounded-2xl" />
      </div>
      <div className="skeleton-shimmer h-12 rounded-2xl" />
      <div className="space-y-3">
        <div className="skeleton-shimmer h-20 rounded-2xl" />
        <div className="skeleton-shimmer h-20 rounded-2xl" />
        <div className="skeleton-shimmer h-20 rounded-2xl" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="flex justify-between">
        <div className="skeleton-shimmer h-4 w-48 rounded" />
        <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
      </div>
      <div className="skeleton-shimmer h-72 rounded-2xl" />
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="skeleton-shimmer h-16 rounded-xl" />
        <div className="skeleton-shimmer h-16 rounded-xl" />
        <div className="skeleton-shimmer h-16 rounded-xl" />
      </div>
    </div>
  );
}
