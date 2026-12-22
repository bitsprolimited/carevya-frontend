import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function MessagesSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid min-h-0 flex-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading messages"
    >
      <span className="sr-only">Loading messages…</span>
      <section className="flex min-h-[28rem] flex-col rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] px-4 py-3.5">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <div className="px-4 py-3">
          <Skeleton className="h-10 w-full rounded-full" />
        </div>
        <ul className="space-y-1 px-2 pb-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
              <Skeleton className="size-11 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-10" />
                </div>
                <Skeleton className="h-3 w-44 max-w-full" />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="hidden min-h-[28rem] flex-col rounded-2xl border border-[#E8EEF5] bg-white shadow-sm lg:flex">
        <div className="flex items-center gap-3 border-b border-[#E8EEF5] px-5 py-3.5">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="ml-auto flex gap-2">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4 px-5 py-5">
          <Skeleton className="h-12 w-3/5 rounded-2xl" />
          <Skeleton className="ml-auto h-10 w-2/5 rounded-2xl" />
          <Skeleton className="h-16 w-1/2 rounded-2xl" />
          <Skeleton className="ml-auto h-12 w-3/5 rounded-2xl" />
        </div>
        <div className="border-t border-[#E8EEF5] px-5 py-3.5">
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </section>
    </div>
  );
}
