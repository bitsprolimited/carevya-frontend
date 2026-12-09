"use client";

import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";

export function AdminPlaceholderView({
  title,
  subtitle = "This section is next — UI coming soon.",
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar title={title} subtitle={subtitle} />
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-[#D7E0EA] bg-white px-6 py-16 text-center">
          <div>
            <p className="text-base font-semibold text-navy">{title}</p>
            <p className="mt-2 max-w-sm text-sm text-navy/50">
              Screen not implemented yet. Share the design and we&apos;ll wire
              it up next.
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
