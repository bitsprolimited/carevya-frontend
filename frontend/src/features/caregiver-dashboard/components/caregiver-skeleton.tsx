import { Skeleton } from "@/components/ui/skeleton";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { cn } from "@/lib/utils";

function CaregiverTopbarSkeleton() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48 sm:w-56" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-full max-w-sm flex-1 rounded-full sm:w-72" />
        <Skeleton className="hidden size-10 rounded-full lg:block" />
      </div>
    </div>
  );
}

function CaregiverCardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-12" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] py-2 last:border-b-0"
          >
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Page content placeholder inside the caregiver shell. */
export function CaregiverPageContentSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading page"
    >
      <span className="sr-only">Loading…</span>
      <CaregiverTopbarSkeleton />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm"
          >
            <Skeleton className="mb-3 size-9 rounded-full" />
            <Skeleton className="h-6 w-16" />
            <Skeleton className="mt-2 h-3.5 w-24" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
        <CaregiverCardSkeleton rows={5} />
        <CaregiverCardSkeleton rows={4} />
      </div>
    </div>
  );
}

export function CaregiverPageSkeleton() {
  return (
    <CaregiverShell>
      <CaregiverPageContentSkeleton />
    </CaregiverShell>
  );
}

export function CaregiverProfileSkeleton() {
  return (
    <CaregiverShell>
      <div
        className="flex min-h-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8"
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="Loading profile"
      >
        <span className="sr-only">Loading profile…</span>
        <CaregiverTopbarSkeleton />
        <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="size-20 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-4 w-56 max-w-full" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
            <Skeleton className="h-11 w-36 rounded-full" />
          </div>
        </div>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
          <div className="space-y-5">
            <CaregiverCardSkeleton rows={5} />
            <CaregiverCardSkeleton rows={3} />
          </div>
          <div className="space-y-5">
            <CaregiverCardSkeleton rows={4} />
            <CaregiverCardSkeleton rows={3} />
          </div>
        </div>
      </div>
    </CaregiverShell>
  );
}

/** Table body rows for caregiver list pages while data loads. */
export function CaregiverTableRowsSkeleton({
  columns,
  rows = 5,
  withAvatar = true,
}: {
  columns: number;
  rows?: number;
  withAvatar?: boolean;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, row) => (
        <tr
          key={row}
          className="border-t border-[#EEF2F7]"
          aria-busy={row === 0 ? true : undefined}
          aria-label={row === 0 ? "Loading" : undefined}
        >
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

/** Stacked rows for panels, dropdowns and short lists. */
export function CaregiverListSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading"
      className={cn("space-y-2", className)}
    >
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border border-[#EEF2F7] px-3.5 py-3"
        >
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40 max-w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
