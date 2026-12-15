"use client";

import { ChevronDown, Columns3, Info, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  logPeriodFilters,
  logStatusStyles,
  type AdminLogListItem,
  type AdminLogStatus,
} from "@/features/admin-dashboard/data/logs-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import { asArray, num } from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminLogs,
  getAdminLogsSummary,
} from "@/features/admin-dashboard/services/admin-misc-service";
import { mapLogRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

type TabId = "open" | "resolved" | "all";

const TABS: { id: TabId; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "resolved", label: "Resolved" },
  { id: "all", label: "All" },
];

const COLUMN_KEYS = [
  "when",
  "actor",
  "action",
  "entity",
  "reason",
  "status",
] as const;

export function AdminLogsView() {
  const [tab, setTab] = useState<TabId>("open");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("this_month");
  const [visibleColumns, setVisibleColumns] = useState<
    Record<(typeof COLUMN_KEYS)[number], boolean>
  >({
    when: true,
    actor: true,
    action: true,
    entity: true,
    reason: true,
    status: true,
  });
  const [columnsOpen, setColumnsOpen] = useState(false);

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [rawRows, summary] = await Promise.all([
      fetchAllPages(async (page, limit) => {
        const result = await getAdminLogs({ page, limit });
        return {
          rows: asArray(result.items),
          totalPages: totalPagesOf(result.pagination),
        };
      }),
      getAdminLogsSummary().catch(() => null),
    ]);
    return { logs: rawRows.map(mapLogRow), summary };
  }, []);

  const logs: AdminLogListItem[] = useMemo(() => data?.logs ?? [], [data]);

  const counts = useMemo(() => {
    const open = logs.filter((item) => item.status === "open").length;
    const resolved = logs.filter((item) => item.status === "resolved").length;
    const summary = data?.summary;
    return {
      open: summary ? num(summary.open, open) : open,
      resolved: summary ? num(summary.resolved, resolved) : resolved,
      all: summary ? num(summary.all, logs.length) : logs.length,
    };
  }, [logs, data]);

  const visibleCount = COLUMN_KEYS.filter((key) => visibleColumns[key]).length;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (!q) return true;
      return (
        item.action.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q) ||
        item.entityType.toLowerCase().includes(q) ||
        item.entityId.toLowerCase().includes(q)
      );
    });
  }, [logs, tab, query, period]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Logs"
          subtitle="Technical issues across the platform for developers to fix"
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
                  placeholder="Search logs"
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
                  {logPeriodFilters.map((option) => (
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
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setColumnsOpen((open) => !open)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D7E0EA] bg-white px-3.5 text-sm font-medium text-navy hover:bg-surface-soft"
                >
                  <Columns3 className="size-4 text-navy/45" aria-hidden />
                  Columns {visibleCount}/{COLUMN_KEYS.length}
                </button>
                {columnsOpen ? (
                  <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-[#E8EEF5] bg-white p-2 shadow-lg">
                    {COLUMN_KEYS.map((key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-navy hover:bg-surface-soft"
                      >
                        <input
                          type="checkbox"
                          checked={visibleColumns[key]}
                          onChange={(event) =>
                            setVisibleColumns((current) => ({
                              ...current,
                              [key]: event.target.checked,
                            }))
                          }
                          className="size-4 rounded border-[#D7E0EA] text-brand-blue"
                        />
                        <span className="capitalize">{key}</span>
                      </label>
                    ))}
                  </div>
                ) : null}
              </div>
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
                  {visibleColumns.when ? (
                    <th className="px-5 py-3 font-semibold">When</th>
                  ) : null}
                  {visibleColumns.actor ? (
                    <th className="px-5 py-3 font-semibold">Actor</th>
                  ) : null}
                  {visibleColumns.action ? (
                    <th className="px-5 py-3 font-semibold">Action</th>
                  ) : null}
                  {visibleColumns.entity ? (
                    <th className="px-5 py-3 font-semibold">Entity</th>
                  ) : null}
                  {visibleColumns.reason ? (
                    <th className="px-5 py-3 font-semibold">Reason</th>
                  ) : null}
                  {visibleColumns.status ? (
                    <th className="px-5 py-3 font-semibold">Status</th>
                  ) : null}
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const status = logStatusStyles[item.status as AdminLogStatus];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      {visibleColumns.when ? (
                        <td className="px-5 py-4 whitespace-nowrap text-navy/55">
                          {item.whenLabel}
                        </td>
                      ) : null}
                      {visibleColumns.actor ? (
                        <td className="px-5 py-4 font-mono text-xs">
                          {item.actor}
                        </td>
                      ) : null}
                      {visibleColumns.action ? (
                        <td className="px-5 py-4 font-mono text-xs font-semibold text-navy">
                          {item.action}
                        </td>
                      ) : null}
                      {visibleColumns.entity ? (
                        <td className="px-5 py-4">
                          <p className="font-medium text-navy">
                            {item.entityType}
                          </p>
                          <p className="max-w-[12rem] truncate font-mono text-[0.6875rem] text-navy/40">
                            {item.entityId}
                          </p>
                        </td>
                      ) : null}
                      {visibleColumns.reason ? (
                        <td className="px-5 py-4 font-mono text-xs text-navy/70">
                          {item.reason}
                        </td>
                      ) : null}
                      {visibleColumns.status ? (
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
                      ) : null}
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/logs/${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-full bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-hover"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
                  loading ? (
                    <AdminTableBodySkeleton
                      columns={visibleCount + 1}
                      rows={6}
                      withAvatar={false}
                    />
                  ) : (
                    <tr>
                      <td
                        colSpan={visibleCount + 1}
                        className="px-5 py-12 text-center text-sm text-navy/45"
                      >
                        {error
                          ? "No logs to show."
                          : "No logs match these filters."}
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
              Logs are kept for 90 days. Mark a log as resolved only after the
              fix is live, and note what fixed it so the next developer can find
              it.
            </p>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
