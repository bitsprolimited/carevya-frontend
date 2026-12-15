"use client";

import { ChevronDown, Info, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  reportPeriodFilters,
  reportStatusStyles,
  type AdminReportListItem,
  type ReportStatus,
} from "@/features/admin-dashboard/data/reports-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import {
  asArray,
  asRecord,
  num,
} from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminReports,
  getAdminReportsSummary,
} from "@/features/admin-dashboard/services/admin-reports-service";
import { mapReportRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

type TabId = "open" | "investigating" | "resolved" | "all";

const TABS: { id: TabId; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "investigating", label: "Investigating" },
  { id: "resolved", label: "Resolved" },
  { id: "all", label: "All" },
];

export function AdminReportsView() {
  const [tab, setTab] = useState<TabId>("open");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("this_month");

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [rawRows, summary] = await Promise.all([
      fetchAllPages(async (nextPage, size) => {
        const result = await getAdminReports({
          page: nextPage,
          pageSize: size,
        });
        return {
          rows: asArray(result.reports),
          totalPages: totalPagesOf(result.meta),
        };
      }),
      getAdminReportsSummary().catch(() => null),
    ]);
    return {
      reports: rawRows.map(mapReportRow),
      summary: summary ? asRecord(summary.counts ?? summary) : null,
    };
  }, []);

  const reports: AdminReportListItem[] = useMemo(
    () => data?.reports ?? [],
    [data],
  );

  const counts = useMemo(() => {
    const byStatus = (status: ReportStatus) =>
      reports.filter((item) => item.status === status).length;
    const summary = data?.summary;
    return {
      open: summary ? num(summary.open, byStatus("open")) : byStatus("open"),
      investigating: summary
        ? num(
            summary.investigating ?? summary.in_review,
            byStatus("investigating"),
          )
        : byStatus("investigating"),
      resolved: summary
        ? num(summary.resolved, byStatus("resolved"))
        : byStatus("resolved"),
      all: summary ? num(summary.all ?? summary.total, reports.length) : reports.length,
    };
  }, [reports, data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.raisedByName.toLowerCase().includes(q) ||
        item.aboutName.toLowerCase().includes(q) ||
        item.bookingCode.toLowerCase().includes(q)
      );
    });
  }, [reports, tab, query, period]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Reports"
          subtitle="Issues raised by careseekers and caregivers"
        />

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto">
              {TABS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative shrink-0 px-3 pb-3 text-sm font-medium transition-colors",
                      active
                        ? "text-brand-blue"
                        : "text-navy/50 hover:text-navy",
                    )}
                  >
                    {item.label} ({counts[item.id]})
                    {active ? (
                      <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-blue" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2 lg:mb-0">
              <div className="relative flex h-10 min-w-[12rem] flex-1 items-center rounded-full border border-[#D7E0EA] bg-white px-3 sm:max-w-xs">
                <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search reports"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>
              <label className="relative inline-flex">
                <span className="sr-only">Period</span>
                <select
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {reportPeriodFilters.map((option) => (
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
          </div>

          {error ? (
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError message={error} onRetry={reload} />
            </div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Report</th>
                  <th className="px-5 py-3 font-semibold">Raised by</th>
                  <th className="px-5 py-3 font-semibold">About</th>
                  <th className="px-5 py-3 font-semibold">Booking</th>
                  <th className="px-5 py-3 font-semibold">Opened</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const status = reportStatusStyles[item.status as ReportStatus];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy">{item.code}</p>
                        <p className="text-xs text-navy/45">{item.title}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.raisedByInitials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-navy">
                              {item.raisedByName}
                            </p>
                            <p className="text-xs text-navy/45">
                              {item.raisedByRole}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.aboutInitials}
                          </span>
                          <span className="font-medium text-navy">
                            {item.aboutName}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/bookings/${item.bookingId}`}
                          className="font-medium text-brand-blue hover:underline"
                        >
                          {item.bookingCode}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-navy/55">
                        {item.openedLabel}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                            status.className,
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", status.dot)}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {item.status === "resolved" ? (
                          <Link
                            href={`/admin/reports/${item.id}`}
                            className="inline-flex h-9 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-4 text-sm font-semibold text-navy hover:bg-surface-soft"
                          >
                            View
                          </Link>
                        ) : (
                          <Link
                            href={`/admin/reports/${item.id}`}
                            className="inline-flex h-9 items-center justify-center rounded-full bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-hover"
                          >
                            Investigate
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
                  loading ? (
                    <AdminTableBodySkeleton
                      columns={7}
                      rows={6}
                      withAvatar={false}
                    />
                  ) : (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-navy/45"
                      >
                        {error
                          ? "No reports to show."
                          : "No reports match these filters."}
                      </td>
                    </tr>
                  )
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2.5 border-t border-[#E8EEF5] bg-[#F8FAFC] px-4 py-3.5 text-sm text-navy/60 sm:px-5">
            <Info
              className="mt-0.5 size-4 shrink-0 text-brand-blue"
              aria-hidden
            />
            <p>
              Urgent safety reports must get a call from the on-call admin
              within 1 hr. Money for a disputed booking stays held until the
              report is resolved.
            </p>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
