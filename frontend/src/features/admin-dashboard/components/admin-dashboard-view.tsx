"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BookingStatusChart,
  BookingValueChart,
  CareTypeChart,
  SignupsChart,
  TopAreasList,
} from "@/features/admin-dashboard/components/admin-dashboard-charts";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import {
  AdminCardListSkeleton,
  AdminChartCardSkeleton,
  AdminKpiSkeletonGrid,
  AdminTableBodySkeleton,
} from "@/features/admin-dashboard/components/admin-skeleton";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  adminActivityStatusStyles,
  adminVerificationStatusStyles,
  type AdminPeriod,
} from "@/features/admin-dashboard/data/mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  mapDashboardOverview,
  PERIOD_TO_API,
} from "@/features/admin-dashboard/services/admin-dashboard-mappers";
import { getAdminDashboardOverview } from "@/features/admin-dashboard/services/admin-dashboard-service";
import { cn } from "@/lib/utils";

const PERIOD_OPTIONS: { value: AdminPeriod; label: string }[] = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
];

export function AdminDashboardView() {
  const [period, setPeriod] = useState<AdminPeriod>("this_month");
  const apiPeriod = PERIOD_TO_API[period];
  const { data, error, loading, reload } = useAdminQuery(
    () => getAdminDashboardOverview(apiPeriod),
    [apiPeriod],
  );
  const view = useMemo(() => mapDashboardOverview(data ?? {}), [data]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Dashboard"
          subtitle="Overview, KPIs, insights and recent activity in one place."
        />

        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-navy">Overview</h2>
            <label className="relative inline-flex">
              <span className="sr-only">Period</span>
              <select
                value={period}
                onChange={(event) =>
                  setPeriod(event.target.value as AdminPeriod)
                }
                className="h-9 appearance-none rounded-full border border-[#D7E0EA] bg-white py-1.5 pr-9 pl-3.5 text-sm text-navy outline-none focus:border-brand-blue"
              >
                {PERIOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-navy/40"
                aria-hidden
              />
            </label>
          </div>

          {error ? (
            <div className="mb-3">
              <AdminInlineError message={error} onRetry={reload} />
            </div>
          ) : null}

          {loading && !data ? (
            <AdminKpiSkeletonGrid />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {view.kpis.map((kpi) => (
                <article
                  key={kpi.id}
                  className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-navy/55">{kpi.label}</p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-navy">
                    {kpi.value}
                  </p>
                  {kpi.actionLabel && kpi.href ? (
                    <Link
                      href={kpi.href}
                      className="mt-3 inline-flex text-sm font-medium text-brand-blue hover:underline"
                    >
                      {kpi.actionLabel}
                    </Link>
                  ) : (
                    <p className="mt-3 text-sm text-navy/35">This period</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-navy">Insights</h2>
          {loading && !data ? (
            <>
              <div className="grid gap-4 xl:grid-cols-2">
                <AdminChartCardSkeleton />
                <AdminChartCardSkeleton />
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                <AdminChartCardSkeleton />
                <AdminChartCardSkeleton />
                <AdminChartCardSkeleton />
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-4 xl:grid-cols-2">
                <BookingValueChart
                  series={view.bookingValue.series}
                  totalPaidLabel={view.bookingValue.totalPaidLabel}
                  changeLabel={view.bookingValue.changeLabel}
                />
                <BookingStatusChart slices={view.bookingStatus} />
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                <SignupsChart series={view.signups} />
                <CareTypeChart shares={view.careTypes} />
                <TopAreasList areas={view.topAreas} />
              </div>
            </>
          )}
        </section>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
          <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] px-5 py-4">
              <h2 className="text-base font-semibold text-navy">
                Recent activity
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Activity</th>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Time</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {view.activity.map((item) => {
                    const status = adminActivityStatusStyles[item.status];
                    return (
                      <tr
                        key={item.id}
                        className="border-t border-[#EEF2F7] text-navy/80"
                      >
                        <td className="px-5 py-3.5 font-medium text-navy">
                          {item.activity}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-2">
                            <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                              {item.userInitials}
                            </span>
                            {item.userName}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-navy/50">
                          {item.timeLabel}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                              status.className,
                            )}
                          >
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {view.activity.length === 0 ? (
                    loading ? (
                      <AdminTableBodySkeleton columns={4} rows={5} withAvatar />
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-10 text-center text-sm text-navy/45"
                        >
                          {error
                            ? "No activity to show."
                            : "No recent activity."}
                        </td>
                      </tr>
                    )
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-navy">
                Verification queue
              </h2>
              <span className="rounded-full bg-[#EAF2FF] px-2 py-0.5 text-[0.6875rem] font-semibold text-brand-blue">
                {view.verificationQueue.length}
              </span>
            </div>

            <ul className="mt-4 space-y-3">
              {view.verificationQueue.length === 0 ? (
                loading ? (
                  <AdminCardListSkeleton rows={4} />
                ) : (
                  <li className="text-sm text-navy/45">
                    {error
                      ? "No queue to show."
                      : "Nothing waiting for review."}
                  </li>
                )
              ) : null}
              {view.verificationQueue.map((item) => {
                const status = adminVerificationStatusStyles[item.status];
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[#EEF2F7] px-3.5 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-navy/50">
                          {item.careType} · {item.location}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-semibold ring-1 ring-inset",
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Link
              href="/admin/verifications"
              className="mt-4 inline-flex text-sm font-medium text-brand-blue hover:underline"
            >
              Open verification list →
            </Link>
          </aside>
        </section>
      </div>
    </AdminShell>
  );
}
