import { adminLaptopDensityClassName } from "@/features/admin-dashboard/lib/admin-density";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Full-page admin shell placeholder while the session is checked. */
export function AdminSessionSkeleton() {
  return (
    <div
      className={cn("flex min-h-screen bg-[#F5F7FB]", adminLaptopDensityClassName)}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading admin"
    >
      <span className="sr-only">Loading admin…</span>

      <aside className="hidden w-[15.5rem] shrink-0 border-r border-[#E8EEF5] bg-white p-4 lg:flex lg:flex-col lg:gap-6">
        <div className="flex items-center gap-2.5 px-1">
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-2.5 w-14" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="mb-2 h-2.5 w-12" />
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="mt-auto space-y-2">
          <Skeleton className="mb-2 h-2.5 w-12" />
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[#E8EEF5] bg-white px-3 sm:px-4 lg:hidden">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-4 w-20" />
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <AdminPageHeaderSkeleton />
          <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <AdminListToolbarSkeleton />
            <div className="hidden sm:block">
              <div className="grid grid-cols-6 gap-3 bg-[#F8FAFC] px-5 py-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-3 w-full" />
                ))}
              </div>
            </div>
            <table className="min-w-full">
              <tbody>
                <AdminTableBodySkeleton columns={6} rows={6} withAvatar />
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}

export function AdminPageHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48 sm:w-56" />
        <Skeleton className="h-4 w-64 max-w-full sm:w-80" />
      </div>
      <div className="hidden items-center gap-2 lg:flex">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-10 w-44 rounded-full" />
      </div>
    </div>
  );
}

export function AdminListToolbarSkeleton() {
  return (
    <div className="flex flex-col gap-3 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5">
      <div className="flex flex-wrap gap-2 pb-1">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-8 w-24 rounded-full" />
        ))}
      </div>
      <div className="flex flex-wrap gap-2 pb-4">
        <Skeleton className="h-10 w-full max-w-xs rounded-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>
  );
}

/** Table body rows for list pages while data loads. */
export function AdminTableBodySkeleton({
  columns,
  rows = 6,
  withAvatar = false,
}: {
  columns: number;
  rows?: number;
  withAvatar?: boolean;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, row) => (
        <tr key={row} className="border-t border-[#EEF2F7]">
          {Array.from({ length: columns }).map((_, col) => (
            <td key={col} className="px-5 py-4">
              {withAvatar && col === 0 ? (
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ) : (
                <Skeleton
                  className={
                    col === columns - 1 ? "h-8 w-16 rounded-full" : "h-3.5 w-20"
                  }
                />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Detail pages (caregiver, careseeker, booking, etc.). */
export function AdminDetailSkeleton() {
  return (
    <div
      className="space-y-4"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading details"
    >
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-4 w-48" />
      <section className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Skeleton className="size-16 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-64 max-w-full" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-32 rounded-full" />
            <Skeleton className="h-10 w-36 rounded-full" />
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-[#EEF2F7] px-3.5 py-3"
                >
                  <Skeleton className="size-11 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-9 w-24 rounded-full" />
                </div>
              ))}
            </div>
          </section>
          <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <div className="border-b border-[#E8EEF5] px-5 py-4">
              <Skeleton className="h-5 w-24" />
            </div>
            <table className="min-w-full">
              <tbody>
                <AdminTableBodySkeleton columns={5} rows={4} withAvatar />
              </tbody>
            </table>
          </section>
        </div>
        <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <Skeleton className="mb-4 h-5 w-20" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 border-t border-[#EEF2F7] py-3 first:border-t-0 first:pt-0"
              >
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function AdminCardListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <li
          key={index}
          className="rounded-xl border border-[#EEF2F7] px-3.5 py-3"
          aria-busy={index === 0 ? true : undefined}
          aria-label={index === 0 ? "Loading" : undefined}
        >
          <div className="flex items-start gap-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-40 max-w-full" />
              <Skeleton className="h-3 w-56 max-w-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </li>
      ))}
    </>
  );
}

export function AdminKpiSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <article
          key={index}
          className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm"
        >
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-3 h-8 w-20" />
          <Skeleton className="mt-3 h-3 w-24" />
        </article>
      ))}
    </div>
  );
}

export function AdminChartCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-4 h-40 w-full rounded-xl" />
    </div>
  );
}

export function AdminDocumentPreviewSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading document">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-56 w-full rounded-lg" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function AdminSettingsFormSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <section
          key={index}
          className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm"
        >
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-1 h-3 w-56 max-w-full" />
          <div className="mt-4 space-y-4">
            {Array.from({ length: 3 }).map((_, row) => (
              <div key={row} className="space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
