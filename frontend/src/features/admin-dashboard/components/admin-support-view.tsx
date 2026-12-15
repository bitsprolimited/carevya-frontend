"use client";

import { ChevronDown, Info, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  supportSortOptions,
  supportTicketStatusStyles,
  type SupportListItem,
  type SupportTicketStatus,
} from "@/features/admin-dashboard/data/support-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import { asArray, num } from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminSupportConversations,
  getAdminSupportSummary,
} from "@/features/admin-dashboard/services/admin-support-service";
import { mapSupportRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { cn } from "@/lib/utils";

type TabId = "open" | "help" | "issue" | "closed";

const TABS: { id: TabId; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "help", label: "Help requests" },
  { id: "issue", label: "Issue reports" },
  { id: "closed", label: "Closed" },
];

function isOpenStatus(status: SupportTicketStatus) {
  return status !== "closed" && status !== "solved";
}

export function AdminSupportView() {
  const [tab, setTab] = useState<TabId>("open");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [rawRows, summary] = await Promise.all([
      fetchAllPages(async (page, limit) => {
        const result = await getAdminSupportConversations({ page, limit });
        return {
          rows: asArray(result.items),
          totalPages: totalPagesOf(result.pagination ?? result.meta),
        };
      }),
      getAdminSupportSummary().catch(() => null),
    ]);
    return { items: rawRows.map(mapSupportRow), summary };
  }, []);

  const inbox: SupportListItem[] = useMemo(() => data?.items ?? [], [data]);

  const counts = useMemo(() => {
    const open = inbox.filter((item) => isOpenStatus(item.status)).length;
    const help = inbox.filter(
      (item) => item.kind === "help" && isOpenStatus(item.status),
    ).length;
    const issue = inbox.filter(
      (item) => item.kind === "issue" && isOpenStatus(item.status),
    ).length;
    const closed = inbox.filter(
      (item) => item.status === "closed" || item.status === "solved",
    ).length;
    const summary = data?.summary;
    return {
      open: summary ? num(summary.open, open) : open,
      help,
      issue,
      closed: summary ? num(summary.resolved, closed) : closed,
    };
  }, [inbox, data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = inbox.filter((item) => {
      if (tab === "open" && !isOpenStatus(item.status)) return false;
      if (tab === "help" && !(item.kind === "help" && isOpenStatus(item.status)))
        return false;
      if (
        tab === "issue" &&
        !(item.kind === "issue" && isOpenStatus(item.status))
      )
        return false;
      if (
        tab === "closed" &&
        item.status !== "closed" &&
        item.status !== "solved"
      )
        return false;
      if (!q) return true;
      return (
        item.fromName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.kindLabel.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q)
      );
    });

    // API returns newest first; reverse for "oldest".
    if (sort === "oldest") filtered = [...filtered].reverse();

    return filtered;
  }, [inbox, tab, query, sort]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Support inbox"
          subtitle="Help requests and issue reports from users"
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
                  placeholder="Search messages"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>
              <label className="relative inline-flex">
                <span className="sr-only">Sort</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {supportSortOptions.map((option) => (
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
                  <th className="px-5 py-3 font-semibold">From</th>
                  <th className="px-5 py-3 font-semibold">Message</th>
                  <th className="px-5 py-3 font-semibold">Channel</th>
                  <th className="px-5 py-3 font-semibold">Received</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const status =
                    supportTicketStatusStyles[item.status as SupportTicketStatus];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.fromInitials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-navy">
                              {item.fromName}
                            </p>
                            <p className="text-xs text-navy/45">
                              {item.fromRole}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy">{item.subject}</p>
                        <p className="text-xs text-navy/45">{item.kindLabel}</p>
                      </td>
                      <td className="px-5 py-4">{item.channel}</td>
                      <td className="px-5 py-4 text-navy/55">
                        {item.receivedLabel}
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
                          href={`/admin/support/${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-full bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-hover"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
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
                          ? "No messages to show."
                          : "No messages match these filters."}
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
              Help requests come from Contact Support and Help &amp; Support.
              Issue reports come from the Report an issue form on a booking.
              Reply within 2 hrs during the day.
            </p>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
