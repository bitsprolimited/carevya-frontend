import { Skeleton } from "@/components/ui/skeleton";

/** Full-page admin shell placeholder while the session is checked. */
export function AdminSessionSkeleton() {
  return (
    <div
      className="flex min-h-screen bg-[#F5F7FB]"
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

          <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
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

            <div className="space-y-0">
              <div className="grid grid-cols-6 gap-3 bg-[#F8FAFC] px-5 py-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-3 w-full" />
                ))}
              </div>
              {Array.from({ length: 6 }).map((_, row) => (
                <div
                  key={row}
                  className="grid grid-cols-6 items-center gap-3 border-t border-[#EEF2F7] px-5 py-4"
                >
                  <div className="col-span-2 flex items-center gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-8 w-16 justify-self-start rounded-full" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
