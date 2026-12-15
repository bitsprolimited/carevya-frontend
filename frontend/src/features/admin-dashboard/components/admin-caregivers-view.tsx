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
  caregiverCareTypeFilters,
  caregiverSortOptions,
  caregiverStatusStyles,
  type AdminCaregiverListItem,
  type AdminCaregiverStatus,
} from "@/features/admin-dashboard/data/caregivers-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import { asArray } from "@/features/admin-dashboard/services/admin-mappers";
import { getAdminCaregivers } from "@/features/admin-dashboard/services/admin-users-service";
import { mapCaregiverRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

type TabId = "all" | AdminCaregiverStatus;

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "suspended", label: "Suspended" },
  { id: "deactivated", label: "Deactivated" },
];

export function AdminCaregiversView() {
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const [careType, setCareType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [jumpPage, setJumpPage] = useState("");

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const rawRows = await fetchAllPages(async (nextPage, size) => {
      const result = await getAdminCaregivers({ page: nextPage, pageSize: size });
      return {
        rows: asArray(result.caregivers),
        totalPages: totalPagesOf(result.meta),
      };
    });
    return rawRows.map(mapCaregiverRow);
  }, []);

  const caregivers: AdminCaregiverListItem[] = useMemo(() => data ?? [], [data]);

  const counts = useMemo(() => {
    const active = caregivers.filter((item) => item.status === "active").length;
    const suspended = caregivers.filter(
      (item) => item.status === "suspended",
    ).length;
    const deactivated = caregivers.filter(
      (item) => item.status === "deactivated",
    ).length;
    return {
      all: caregivers.length,
      active,
      suspended,
      deactivated,
    };
  }, [caregivers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = caregivers.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (careType !== "all") {
        const label =
          caregiverCareTypeFilters
            .find((option) => option.value === careType)
            ?.label.toLowerCase() ?? "";
        if (!item.careType.toLowerCase().includes(label.split(" ")[0] ?? "")) {
          return false;
        }
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.careType.toLowerCase().includes(q) ||
        item.arrangements.toLowerCase().includes(q)
      );
    });

    rows = [...rows].sort((a, b) => {
      if (sort === "earned") {
        const av = Number(a.totalEarnedLabel.replace(/[^\d]/g, ""));
        const bv = Number(b.totalEarnedLabel.replace(/[^\d]/g, ""));
        return bv - av;
      }
      if (sort === "bookings") return b.bookings - a.bookings;
      return 0;
    });
    // API returns newest first; keep that order for "newest".
    if (sort === "oldest") rows = [...rows].reverse();

    return rows;
  }, [caregivers, tab, query, careType, sort]);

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

  function changeTab(next: TabId) {
    setTab(next);
    setPage(1);
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Caregivers"
          subtitle="Every approved caregiver on CareVYA."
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
                    onClick={() => changeTab(item.id)}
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

            <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-center">
              <div className="relative flex h-10 min-w-0 items-center rounded-full border border-[#D7E0EA] bg-white px-3 sm:w-56">
                <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search caregivers"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>

              <label className="relative inline-flex">
                <span className="sr-only">Care type</span>
                <select
                  value={careType}
                  onChange={(event) => {
                    setCareType(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {caregiverCareTypeFilters.map((option) => (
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

              <label className="relative inline-flex">
                <span className="sr-only">Sort</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {caregiverSortOptions.map((option) => (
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
                  <th className="px-5 py-3 font-semibold">Caregiver</th>
                  <th className="px-5 py-3 font-semibold">Care type</th>
                  <th className="px-5 py-3 font-semibold">Bookings</th>
                  <th className="px-5 py-3 font-semibold">Total earned</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((item, index) => {
                  const status = caregiverStatusStyles[item.status];
                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        "border-t border-[#EEF2F7] text-navy/80",
                        index % 2 === 1 && "bg-[#FBFCFD]",
                      )}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
                            {item.initials}
                          </span>
                          <p className="font-semibold text-navy">{item.name}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-navy">{item.careType}</p>
                        <p className="text-xs text-navy/45">
                          {item.arrangements}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-medium text-navy">
                        {item.bookings}
                      </td>
                      <td className="px-5 py-4 font-medium text-navy">
                        {item.totalEarnedLabel}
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
                        <Link
                          href={`/admin/caregivers/${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-4 text-sm font-semibold text-navy transition-colors hover:bg-surface-soft"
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
                      withAvatar={true}
                    />
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-navy/45"
                      >
                        {error
                          ? "No caregivers to show."
                          : "No caregivers match these filters."}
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
                  {[9, 12, 24].map((size) => (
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
