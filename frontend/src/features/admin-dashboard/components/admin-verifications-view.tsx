"use client";

import { ChevronDown, Clock3, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  listStatusStyles,
  verificationCareTypeFilters,
  verificationPeriodFilters,
  type VerificationListItem,
  type VerificationListStatus,
} from "@/features/admin-dashboard/data/verifications-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import { asArray, num } from "@/features/admin-dashboard/services/admin-mappers";
import { mapVerificationRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import {
  getAdminVerifications,
  getAdminVerificationsSummary,
} from "@/features/admin-dashboard/services/admin-verifications-service";
import { cn } from "@/lib/utils";

type TabId = "all" | VerificationListStatus;

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export function AdminVerificationsView() {
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const [careType, setCareType] = useState("all");
  const [period, setPeriod] = useState("this_month");

  const { data, error, loading, reload } = useAdminQuery(async () => {
    const [rawRows, summary] = await Promise.all([
      fetchAllPages(async (page, pageSize) => {
        const result = await getAdminVerifications({ page, pageSize });
        return {
          rows: asArray(result.verifications),
          totalPages: totalPagesOf(result.meta),
        };
      }),
      getAdminVerificationsSummary().catch(() => null),
    ]);
    return {
      applicants: rawRows.map(mapVerificationRow),
      summary: summary?.counts ?? null,
    };
  }, []);

  const applicants: VerificationListItem[] = useMemo(
    () => data?.applicants ?? [],
    [data],
  );

  const counts = useMemo(() => {
    const computed = {
      all: applicants.length,
      pending: applicants.filter((item) => item.status === "pending").length,
      approved: applicants.filter((item) => item.status === "approved").length,
      rejected: applicants.filter((item) => item.status === "rejected").length,
    };
    const summary = data?.summary;
    if (!summary) return computed;
    return {
      all: num(summary.all, computed.all),
      pending: num(summary.pending, computed.pending),
      approved: num(summary.approved, computed.approved),
      rejected: num(summary.rejected, computed.rejected),
    };
  }, [applicants, data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applicants.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (careType !== "all") {
        const label =
          verificationCareTypeFilters
            .find((option) => option.value === careType)
            ?.label.toLowerCase() ?? "";
        if (!item.careType.toLowerCase().includes(label.split(" ")[0] ?? "")) {
          return false;
        }
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.careType.toLowerCase().includes(q)
      );
    });
  }, [applicants, tab, query, careType, period]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Caregiver verification"
          subtitle="Review applications, documents and references before caregivers go live."
        />

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5">
            <div className="flex flex-wrap gap-x-1 gap-y-1">
              {TABS.map((item) => {
                const active = tab === item.id;
                const count = counts[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative px-3 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                      active
                        ? "text-brand-blue"
                        : "text-navy/50 hover:text-navy",
                    )}
                  >
                    {item.label} ({count})
                    {active ? (
                      <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-blue" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="relative flex h-10 min-w-0 flex-1 items-center rounded-full border border-[#D7E0EA] bg-white px-3 sm:max-w-xs sm:flex-none sm:w-56">
                <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search applicants."
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>

              <label className="relative inline-flex">
                <span className="sr-only">Care type</span>
                <select
                  value={careType}
                  onChange={(event) => setCareType(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {verificationCareTypeFilters.map((option) => (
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
                <span className="sr-only">Period</span>
                <select
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {verificationPeriodFilters.map((option) => (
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
                  <th className="px-5 py-3 font-semibold">Applicant</th>
                  <th className="px-5 py-3 font-semibold">Care type</th>
                  <th className="px-5 py-3 font-semibold">Checks</th>
                  <th className="px-5 py-3 font-semibold">Area</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const status = listStatusStyles[item.status];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
                            {item.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy">
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-navy/45">
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-navy">{item.careType}</p>
                        <p className="text-xs text-navy/45">
                          {item.arrangement}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy">
                          {item.checksDone} of {item.checksTotal}
                        </p>
                        <p className="text-xs text-navy/45">
                          {item.checksNote}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-navy/70">{item.area}</td>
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
                          href={`/admin/verifications/${item.id}`}
                          className={cn(
                            "inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors",
                            item.status === "pending"
                              ? "bg-brand-blue text-white hover:bg-brand-blue-hover"
                              : "border border-[#D7E0EA] bg-white text-navy hover:bg-surface-soft",
                          )}
                        >
                          {item.status === "pending" ? "Review" : "View"}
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
                          ? "No applicants to show."
                          : "No applicants match these filters."}
                      </td>
                    </tr>
                  )
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="m-4 flex items-start gap-3 rounded-xl bg-[#F3F5F8] px-4 py-3 text-sm text-navy/65 sm:m-5">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-navy/45" aria-hidden />
            <p>
              Applicants waiting <strong className="font-semibold text-navy">more than 48 hrs</strong>{" "}
              are marked <strong className="font-semibold text-navy">Overdue</strong>. Review the{" "}
              <strong className="font-semibold text-navy">oldest first</strong> so caregivers can
              start taking requests.
            </p>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
