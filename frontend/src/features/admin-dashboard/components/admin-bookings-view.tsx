"use client";

import {
  ChevronDown,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  bookingListStatusStyles,
  bookingPeriodFilters,
  paymentStatusStyles,
  type AdminBookingListItem,
  type AdminBookingListStatus,
} from "@/features/admin-dashboard/data/bookings-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  getAdminBookings,
  getAdminBookingsSummary,
} from "@/features/admin-dashboard/services/admin-bookings-service";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import {
  asArray,
  asRecord,
  num,
} from "@/features/admin-dashboard/services/admin-mappers";
import { mapBookingRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

type TabId = "all" | AdminBookingListStatus;

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "in_progress", label: "In progress" },
  { id: "awaiting_completion", label: "Awaiting Completion" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function AdminBookingsView() {
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("this_month");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jumpPage, setJumpPage] = useState("");

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [rawRows, summary] = await Promise.all([
      fetchAllPages(async (nextPage, size) => {
        const result = await getAdminBookings({
          page: nextPage,
          pageSize: size,
        });
        return {
          rows: asArray(result.bookings),
          totalPages: totalPagesOf(result.meta),
        };
      }),
      getAdminBookingsSummary().catch(() => null),
    ]);
    return {
      bookings: rawRows.map(mapBookingRow),
      summary: summary ? asRecord(summary.counts ?? summary) : null,
    };
  }, []);

  const bookings: AdminBookingListItem[] = useMemo(
    () => data?.bookings ?? [],
    [data],
  );

  const counts = useMemo(() => {
    const byStatus = (status: AdminBookingListStatus) =>
      bookings.filter((item) => item.status === status).length;
    const summary = data?.summary;
    const pick = (key: AdminBookingListStatus) =>
      summary ? num(summary[key], byStatus(key)) : byStatus(key);
    return {
      all: summary ? num(summary.all ?? summary.total, bookings.length) : bookings.length,
      pending: pick("pending"),
      confirmed: pick("confirmed"),
      in_progress: pick("in_progress"),
      awaiting_completion: pick("awaiting_completion"),
      completed: pick("completed"),
      cancelled: pick("cancelled"),
      disputed: pick("disputed"),
    };
  }, [bookings, data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.careseekerName.toLowerCase().includes(q) ||
        item.caregiverName.toLowerCase().includes(q) ||
        item.serviceLabel.toLowerCase().includes(q)
      );
    });
  }, [bookings, tab, query, period]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    const pages: Array<number | "ellipsis"> = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push("ellipsis");
    for (let value = start; value <= end; value += 1) pages.push(value);
    if (end < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <AdminTopbar
            title="Bookings"
            subtitle="Every booking between careseekers and caregivers."
          />
          <div className="relative flex h-11 min-w-0 items-center rounded-full border border-[#D7E0EA] bg-white px-4 shadow-sm lg:max-w-md lg:flex-1">
            <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search requests, careseekers or bookings"
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-navy outline-none placeholder:text-navy/40"
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto">
              {TABS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setPage(1);
                    }}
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

            <label className="relative mb-4 inline-flex lg:mb-0">
              <span className="sr-only">Period</span>
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
              >
                {bookingPeriodFilters.map((option) => (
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
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError message={error} onRetry={reload} />
            </div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking</th>
                  <th className="px-5 py-3 font-semibold">Careseeker</th>
                  <th className="px-5 py-3 font-semibold">Caregiver</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((item) => {
                  const status = bookingListStatusStyles[item.status];
                  const payment = paymentStatusStyles[item.paymentStatus];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy">{item.code}</p>
                        <p className="text-xs text-navy/45">
                          {item.serviceLabel}, {item.dateRange}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.careseekerInitials}
                          </span>
                          {item.careseekerName}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.caregiverInitials}
                          </span>
                          {item.caregiverName}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 text-sm font-medium",
                            payment.className,
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", payment.dot)}
                          />
                          {payment.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/bookings/${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-4 text-sm font-semibold text-navy hover:bg-surface-soft"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {pageRows.length === 0 ? (
                  loading ? (
                    <AdminTableBodySkeleton
                      columns={6}
                      rows={6}
                      withAvatar={false}
                    />
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-navy/45"
                      >
                        {error
                          ? "No bookings to show."
                          : "No bookings match these filters."}
                      </td>
                    </tr>
                  )
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 border-t border-[#E8EEF5] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <PagerButton
                label="First page"
                disabled={currentPage <= 1}
                onClick={() => setPage(1)}
              >
                <ChevronFirst className="size-4" aria-hidden />
              </PagerButton>
              <PagerButton
                label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </PagerButton>
              {pageNumbers.map((value, index) =>
                value === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="px-1 text-sm text-navy/40"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPage(value)}
                    className={cn(
                      "inline-flex size-8 items-center justify-center rounded-lg text-sm font-semibold",
                      value === currentPage
                        ? "bg-brand-blue text-white"
                        : "text-navy/60 hover:bg-surface-soft",
                    )}
                  >
                    {value}
                  </button>
                ),
              )}
              <PagerButton
                label="Next page"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
              >
                <ChevronRight className="size-4" aria-hidden />
              </PagerButton>
              <PagerButton
                label="Last page"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(totalPages)}
              >
                <ChevronLast className="size-4" aria-hidden />
              </PagerButton>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-navy/55">
              <form
                className="inline-flex items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const next = Number(jumpPage);
                  if (!Number.isFinite(next)) return;
                  setPage(Math.min(totalPages, Math.max(1, Math.floor(next))));
                  setJumpPage("");
                }}
              >
                <label className="inline-flex items-center gap-2">
                  Go to page
                  <input
                    value={jumpPage}
                    onChange={(event) => setJumpPage(event.target.value)}
                    className="h-9 w-14 rounded-lg border border-[#D7E0EA] px-2 text-center text-navy outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="font-medium text-brand-blue hover:underline"
                >
                  Go →
                </button>
              </form>

              <label className="relative inline-flex items-center gap-2">
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  className="h-9 appearance-none rounded-lg border border-[#D7E0EA] bg-white py-1.5 pr-8 pl-2.5 text-sm text-navy outline-none"
                >
                  {[10, 20, 30].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-navy/40"
                  aria-hidden
                />
              </label>

              <p>
                Showing {pageRows.length} items out of {filtered.length}
              </p>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

function PagerButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-lg text-navy/60 hover:bg-surface-soft disabled:opacity-40"
    >
      {children}
    </button>
  );
}
