"use client";

import { AdminAccountControls } from "@/features/admin-dashboard/components/admin-account-controls";

export function AdminTopbar({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-navy/55">{subtitle}</p>
      </div>
      <div className="hidden shrink-0 lg:block">
        <AdminAccountControls showName />
      </div>
    </header>
  );
}
