"use client";

import Link from "next/link";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";

export function AdminDetailLoading({
  title,
  subtitle,
  label = "Loading…",
}: {
  title: string;
  subtitle: string;
  label?: string;
}) {
  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar title={title} subtitle={subtitle} />
        <div
          role="status"
          className="rounded-2xl border border-[#E8EEF5] bg-white px-6 py-16 text-center text-sm text-navy/50"
        >
          {label}
        </div>
      </div>
    </AdminShell>
  );
}

export function AdminDetailError({
  title,
  subtitle,
  message,
  backHref,
  backLabel,
  onRetry,
}: {
  title: string;
  subtitle: string;
  message: string;
  backHref: string;
  backLabel: string;
  onRetry?: () => void;
}) {
  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar title={title} subtitle={subtitle} />
        <div
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger ring-1 ring-inset ring-red-100"
        >
          {message}
          {onRetry ? (
            <>
              {" "}
              <button
                type="button"
                onClick={onRetry}
                className="font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </>
          ) : null}
        </div>
        <div>
          <Link
            href={backHref}
            className="inline-flex text-sm font-medium text-brand-blue hover:underline"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
