"use client";

import {
  CreditCard,
  Download,
  Flag,
  Info,
  Lock,
  Search,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  ReviewRefundModal,
  ReviewWithdrawalModal,
} from "@/features/admin-dashboard/components/transaction-modals";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  paymentStatusFilters,
  paymentStatusStyles,
  refundStatusFilters,
  refundStatusStyles,
  transactionPeriodFilters,
  withdrawalStatusFilters,
  withdrawalStatusStyles,
  type AdminPaymentRow,
  type AdminRefundRow,
  type AdminWithdrawalRow,
  type PaymentStatus,
} from "@/features/admin-dashboard/data/transactions-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import {
  fetchAllPages,
  totalPagesOf,
} from "@/features/admin-dashboard/services/admin-list-utils";
import { asArray, asRecord } from "@/features/admin-dashboard/services/admin-mappers";
import {
  approveAdminWithdrawal,
  declineAdminWithdrawal,
  exportAdminTransactions,
  getAdminPayments,
  getAdminRefunds,
  getAdminTransactionsSummary,
  getAdminWithdrawal,
  getAdminWithdrawals,
} from "@/features/admin-dashboard/services/admin-transactions-service";
import {
  mapPaymentRow,
  mapRefundRow,
  mapTransactionSummaryCards,
  mapWithdrawalRow,
} from "@/features/admin-dashboard/services/admin-view-mappers";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type TabId = "payments" | "withdrawals" | "refunds";

const TAB_INFO: Record<TabId, string> = {
  payments:
    "Careseekers pay CareVYA. We hold the money until they confirm care is done, then keep 10% and credit the caregiver 90%. Disputed payments stay held until the report is resolved.",
  withdrawals:
    "Withdrawals are free for caregivers. Approved withdrawals reach their bank within 24 hrs on working days. Hold any request where the account name doesn't match the verified ID.",
  refunds:
    "Refunds come from resolved reports or cancellations before care starts. Money goes back to the careseeker's original payment method within 5 working days.",
};

const CARD_ICONS = {
  held: Lock,
  released: CreditCard,
  commission: Wallet,
  refunded: Flag,
} as const;

const CARD_TONES = {
  amber: {
    card: "bg-amber-50/80 border-amber-100",
    icon: "bg-amber-100 text-amber-700",
  },
  emerald: {
    card: "bg-emerald-50/80 border-emerald-100",
    icon: "bg-emerald-100 text-emerald-700",
  },
  blue: {
    card: "bg-sky-50/80 border-sky-100",
    icon: "bg-sky-100 text-sky-700",
  },
  orange: {
    card: "bg-orange-50/80 border-orange-100",
    icon: "bg-orange-100 text-orange-700",
  },
} as const;

function PersonCell({
  name,
  initials,
  sub,
}: {
  name: string;
  initials: string;
  sub?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
        {initials}
      </span>
      <div className="min-w-0">
        <p className="font-medium text-navy">{name}</p>
        {sub ? <p className="text-xs text-navy/45">{sub}</p> : null}
      </div>
    </div>
  );
}

function StatusPill({
  label,
  className,
  dot,
}: {
  label: string;
  className: string;
  dot: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function periodToDateRange(period: string): { from?: string; to?: string } {
  const now = new Date();
  if (period === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: toIsoDate(start), to: toIsoDate(now) };
  }
  if (period === "last_month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: toIsoDate(start), to: toIsoDate(end) };
  }
  if (period === "this_year") {
    const start = new Date(now.getFullYear(), 0, 1);
    return { from: toIsoDate(start), to: toIsoDate(now) };
  }
  return {};
}

export function AdminTransactionsView() {
  const [tab, setTab] = useState<TabId>("payments");
  const [period, setPeriod] = useState("this_month");
  const [exporting, setExporting] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [tableQuery, setTableQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeWithdrawalId, setActiveWithdrawalId] = useState<string | null>(
    null,
  );
  const [withdrawalDetail, setWithdrawalDetail] =
    useState<AdminWithdrawalRow | null>(null);
  const [activeRefundId, setActiveRefundId] = useState<string | null>(null);

  const { from: periodFrom, to: periodTo } = useMemo(
    () => periodToDateRange(period),
    [period],
  );

  const { data: summaryData, loading: summaryLoading } = useAdminQuery(
    () => getAdminTransactionsSummary({ from: periodFrom, to: periodTo }),
    [periodFrom, periodTo],
  );

  const summaryCards = useMemo(
    () => mapTransactionSummaryCards(summaryData),
    [summaryData],
  );

  const {
    data: paymentsData,
    error: paymentsError,
    loading: paymentsLoading,
    reload: reloadPayments,
  } = useAdminQuery(async () => {
    const rawRows = await fetchAllPages(async (page, pageSize) => {
      const result = await getAdminPayments({
        from: periodFrom,
        to: periodTo,
        page,
        pageSize,
      });
      return {
        rows: asArray(result.payments),
        totalPages: totalPagesOf(result.meta),
      };
    });
    return rawRows.map(mapPaymentRow);
  }, [periodFrom, periodTo]);

  const {
    data: withdrawalData,
    error: withdrawalsError,
    loading: withdrawalsLoading,
    reload: reloadWithdrawals,
  } = useAdminQuery(async () => {
    const rawRows = await fetchAllPages(async (page, pageSize) => {
      const result = await getAdminWithdrawals({ page, pageSize });
      return {
        rows: asArray(result.withdrawals),
        totalPages: totalPagesOf(result.meta),
      };
    });
    return rawRows.map(mapWithdrawalRow);
  }, []);

  const {
    data: refundsData,
    error: refundsError,
    loading: refundsLoading,
    reload: reloadRefunds,
  } = useAdminQuery(async () => {
    const rawRows = await fetchAllPages(async (page, pageSize) => {
      const result = await getAdminRefunds({
        from: periodFrom,
        to: periodTo,
        page,
        pageSize,
      });
      return {
        rows: asArray(result.refunds),
        totalPages: totalPagesOf(result.meta),
      };
    });
    return rawRows.map(mapRefundRow);
  }, [periodFrom, periodTo]);

  const payments: AdminPaymentRow[] = useMemo(
    () => paymentsData ?? [],
    [paymentsData],
  );

  const withdrawals: AdminWithdrawalRow[] = useMemo(
    () => withdrawalData ?? [],
    [withdrawalData],
  );

  const refunds: AdminRefundRow[] = useMemo(
    () => refundsData ?? [],
    [refundsData],
  );

  const activeWithdrawal =
    (withdrawalDetail && withdrawalDetail.id === activeWithdrawalId
      ? withdrawalDetail
      : null) ??
    withdrawals.find((item) => item.id === activeWithdrawalId) ??
    null;
  const activeRefund = refunds.find((item) => item.id === activeRefundId) ?? null;

  function errorText(err: unknown) {
    return err instanceof ApiError || err instanceof Error
      ? err.message
      : "Something went wrong.";
  }

  function openWithdrawalReview(id: string) {
    setActiveWithdrawalId(id);
    setWithdrawalDetail(null);
    // Enrich the row with bank / verified-name details when available.
    void getAdminWithdrawal(id)
      .then((detail) => {
        const base = asRecord(detail.withdrawal);
        setWithdrawalDetail(
          mapWithdrawalRow({
            ...base,
            id: base.id ?? base._id ?? id,
            bank: detail.bank ?? base.bank,
            caregiver: detail.caregiver ?? base.caregiver,
            flags: detail.flags ?? base.flags,
          }),
        );
      })
      .catch(() => {
        // Keep the list row if the detail call fails.
      });
  }

  async function approveWithdrawal(id: string) {
    try {
      await approveAdminWithdrawal(id);
      appToast.success("Withdrawal approved");
      setActiveWithdrawalId(null);
      reloadWithdrawals();
    } catch (err) {
      appToast.error(errorText(err));
    }
  }

  async function holdWithdrawal(
    id: string,
    payload: { reason: string; message: string; sendEmail: boolean },
  ) {
    try {
      await declineAdminWithdrawal(id, payload);
      appToast.success("Withdrawal held");
      setActiveWithdrawalId(null);
      reloadWithdrawals();
    } catch (err) {
      appToast.error(errorText(err));
    }
  }

  const counts = useMemo(
    () => ({
      payments: payments.length,
      withdrawals: withdrawals.length,
      refunds: refunds.length,
    }),
    [payments.length, withdrawals.length, refunds.length],
  );

  const paymentRows = useMemo(() => {
    const q = (tableQuery || globalQuery).trim().toLowerCase();
    return payments.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.bookingCode.toLowerCase().includes(q) ||
        item.paidByName.toLowerCase().includes(q) ||
        item.caregiverName.toLowerCase().includes(q)
      );
    });
  }, [payments, tableQuery, globalQuery, statusFilter]);

  const withdrawalRows = useMemo(() => {
    const q = (tableQuery || globalQuery).trim().toLowerCase();
    return withdrawals.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.caregiverName.toLowerCase().includes(q) ||
        item.bankLabel.toLowerCase().includes(q)
      );
    });
  }, [withdrawals, tableQuery, globalQuery, statusFilter]);

  const refundRows = useMemo(() => {
    const q = (tableQuery || globalQuery).trim().toLowerCase();
    return refunds.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.bookingCode.toLowerCase().includes(q) ||
        item.careseekerName.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)
      );
    });
  }, [refunds, tableQuery, globalQuery, statusFilter]);

  async function handleDownloadStatement() {
    if (exporting) return;
    setExporting(true);
    try {
      const exportType = tab;
      const { blob, filename } = await exportAdminTransactions({
        type: exportType,
        from: periodFrom,
        to: periodTo,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || `carevya-${exportType}-statement.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      appToast.success("Statement downloaded");
    } catch (err) {
      appToast.error(errorText(err));
    } finally {
      setExporting(false);
    }
  }

  function changeTab(next: TabId) {
    setTab(next);
    setTableQuery("");
    setStatusFilter("all");
  }

  const statusOptions =
    tab === "payments"
      ? paymentStatusFilters
      : tab === "withdrawals"
        ? withdrawalStatusFilters
        : refundStatusFilters;

  const searchPlaceholder =
    tab === "payments"
      ? "Search bookings"
      : tab === "withdrawals"
        ? "Search caregivers"
        : "Search refunds";

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <AdminTopbar
            title="Transactions"
            subtitle="Money in, money held and money out."
          />
          <div className="relative flex h-11 min-w-0 items-center rounded-full border border-[#D7E0EA] bg-white px-4 shadow-sm lg:max-w-md lg:flex-1">
            <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
            <input
              type="search"
              value={globalQuery}
              onChange={(event) => setGlobalQuery(event.target.value)}
              placeholder="Search requests, careseekers or bookings."
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-navy outline-none placeholder:text-navy/40"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative inline-flex">
            <span className="sr-only">Period</span>
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
            >
              {transactionPeriodFilters.map((option) => (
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
          <Button
            variant="secondary"
            className="rounded-full"
            disabled={exporting}
            onClick={() => void handleDownloadStatement()}
          >
            <Download className="size-4" aria-hidden />
            {exporting ? "Downloading..." : "Download statement"}
          </Button>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = CARD_ICONS[card.id as keyof typeof CARD_ICONS] ?? Wallet;
            const tone = CARD_TONES[card.tone];
            return (
              <article
                key={card.id}
                className={cn(
                  "rounded-2xl border p-5 shadow-sm",
                  tone.card,
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-navy/60">{card.label}</p>
                  <span
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-full",
                      tone.icon,
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                </div>
                {summaryLoading && !summaryData ? (
                  <>
                    <Skeleton className="mt-3 h-8 w-32" />
                    <Skeleton className="mt-2 h-4 w-44" />
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-navy">
                      {card.value}
                    </p>
                    <p className="mt-1.5 text-sm text-navy/45">{card.note}</p>
                  </>
                )}
              </article>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto">
              {(
                [
                  { id: "payments", label: "Payments" },
                  { id: "withdrawals", label: "Withdrawals" },
                  { id: "refunds", label: "Refunds" },
                ] as const
              ).map((item) => {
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

            <div className="mb-4 flex flex-wrap items-center gap-2 lg:mb-0">
              <div className="relative flex h-10 min-w-[12rem] flex-1 items-center rounded-full border border-[#D7E0EA] bg-white px-3 sm:max-w-xs">
                <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
                <input
                  type="search"
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm text-navy outline-none placeholder:text-navy/40"
                />
              </div>
              <label className="relative inline-flex">
                <span className="sr-only">Status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D7E0EA] bg-white py-2 pr-9 pl-3.5 text-sm text-navy outline-none"
                >
                  {statusOptions.map((option) => (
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

          {tab === "payments" && paymentsError ? (
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError
                message={paymentsError}
                onRetry={reloadPayments}
              />
            </div>
          ) : null}

          {tab === "withdrawals" && withdrawalsError ? (
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError
                message={withdrawalsError}
                onRetry={reloadWithdrawals}
              />
            </div>
          ) : null}

          {tab === "refunds" && refundsError ? (
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError
                message={refundsError}
                onRetry={reloadRefunds}
              />
            </div>
          ) : null}

          <div className="overflow-x-auto">
            {tab === "payments" ? (
              <PaymentsTable
                rows={paymentRows}
                loading={paymentsLoading}
                failed={Boolean(paymentsError)}
              />
            ) : null}
            {tab === "withdrawals" ? (
              <WithdrawalsTable
                rows={withdrawalRows}
                onReview={openWithdrawalReview}
                loading={withdrawalsLoading}
                failed={Boolean(withdrawalsError)}
              />
            ) : null}
            {tab === "refunds" ? (
              <RefundsTable
                rows={refundRows}
                onReview={(id) => setActiveRefundId(id)}
                loading={refundsLoading}
                failed={Boolean(refundsError)}
              />
            ) : null}
          </div>

          <div className="flex items-start gap-2.5 border-t border-[#E8EEF5] bg-[#F8FAFC] px-4 py-3.5 text-sm text-navy/60 sm:px-5">
            <Info className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden />
            <p>{TAB_INFO[tab]}</p>
          </div>
        </section>
      </div>

      <ReviewWithdrawalModal
        open={Boolean(activeWithdrawal)}
        withdrawal={activeWithdrawal}
        onClose={() => setActiveWithdrawalId(null)}
        onApproveAnyway={() => {
          if (!activeWithdrawal) return;
          void approveWithdrawal(activeWithdrawal.id);
        }}
        onHold={(payload) => {
          if (!activeWithdrawal) return;
          void holdWithdrawal(activeWithdrawal.id, payload);
        }}
      />

      <ReviewRefundModal
        open={Boolean(activeRefund)}
        refund={activeRefund}
        onClose={() => setActiveRefundId(null)}
        onApprove={() => {
          setActiveRefundId(null);
          reloadRefunds();
        }}
        onDecline={() => {
          setActiveRefundId(null);
          reloadRefunds();
        }}
      />
    </AdminShell>
  );
}

function PaymentsTable({
  rows,
  loading,
  failed,
}: {
  rows: AdminPaymentRow[];
  loading: boolean;
  failed: boolean;
}) {
  return (
    <table className="min-w-full text-left text-sm">
      <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
        <tr>
          <th className="px-5 py-3 font-semibold">Payment</th>
          <th className="px-5 py-3 font-semibold">Paid by</th>
          <th className="px-5 py-3 font-semibold">Caregiver</th>
          <th className="px-5 py-3 font-semibold">Amount</th>
          <th className="px-5 py-3 font-semibold">Commission</th>
          <th className="px-5 py-3 font-semibold">Method</th>
          <th className="px-5 py-3 font-semibold">Status</th>
          <th className="px-5 py-3 font-semibold">Date</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => {
          const status = paymentStatusStyles[item.status as PaymentStatus];
          return (
            <tr key={item.id} className="border-t border-[#EEF2F7] text-navy/80">
              <td className="px-5 py-4">
                <p className="font-semibold text-navy">{item.code}</p>
                <p className="text-xs text-navy/45">{item.bookingCode}</p>
              </td>
              <td className="px-5 py-4">
                <PersonCell
                  name={item.paidByName}
                  initials={item.paidByInitials}
                />
              </td>
              <td className="px-5 py-4">
                <PersonCell
                  name={item.caregiverName}
                  initials={item.caregiverInitials}
                />
              </td>
              <td className="px-5 py-4 font-semibold text-navy">
                {item.amountLabel}
              </td>
              <td className="px-5 py-4">{item.commissionLabel}</td>
              <td className="px-5 py-4">{item.method}</td>
              <td className="px-5 py-4">
                <StatusPill {...status} />
              </td>
              <td className="px-5 py-4 text-navy/55">{item.dateLabel}</td>
            </tr>
          );
        })}
        {rows.length === 0 ? (
          loading ? (
            <AdminTableBodySkeleton columns={8} rows={6} withAvatar />
          ) : (
            <EmptyRow
              colSpan={8}
              label={
                failed
                  ? "No payments to show."
                  : "No payments match these filters."
              }
            />
          )
        ) : null}
      </tbody>
    </table>
  );
}

function WithdrawalsTable({
  rows,
  onReview,
  loading,
  failed,
}: {
  rows: AdminWithdrawalRow[];
  onReview: (id: string) => void;
  loading: boolean;
  failed: boolean;
}) {
  return (
    <table className="min-w-full text-left text-sm">
      <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
        <tr>
          <th className="px-5 py-3 font-semibold">Caregiver</th>
          <th className="px-5 py-3 font-semibold">Amount</th>
          <th className="px-5 py-3 font-semibold">Bank account</th>
          <th className="px-5 py-3 font-semibold">Requested</th>
          <th className="px-5 py-3 font-semibold">Status</th>
          <th className="px-5 py-3 font-semibold">Action</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => {
          const status = withdrawalStatusStyles[item.status];
          const needsReview =
            item.status === "in_review" || item.status === "name_mismatch";
          return (
            <tr key={item.id} className="border-t border-[#EEF2F7] text-navy/80">
              <td className="px-5 py-4">
                <PersonCell
                  name={item.caregiverName}
                  initials={item.caregiverInitials}
                  sub={item.code}
                />
              </td>
              <td className="px-5 py-4 font-semibold text-navy">
                {item.amountLabel}
              </td>
              <td className="px-5 py-4">{item.bankLabel}</td>
              <td className="px-5 py-4 text-navy/55">{item.requestedLabel}</td>
              <td className="px-5 py-4">
                <StatusPill {...status} />
              </td>
              <td className="px-5 py-4">
                {needsReview ? (
                  <button
                    type="button"
                    onClick={() => onReview(item.id)}
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[#D7E0EA] bg-white px-4 text-sm font-semibold text-navy hover:bg-surface-soft"
                  >
                    Review
                  </button>
                ) : (
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand-blue hover:underline"
                  >
                    Receipt
                  </button>
                )}
              </td>
            </tr>
          );
        })}
        {rows.length === 0 ? (
          loading ? (
            <AdminTableBodySkeleton columns={6} rows={6} withAvatar />
          ) : (
            <EmptyRow
              colSpan={6}
              label={
                failed
                  ? "No withdrawals to show."
                  : "No withdrawals match these filters."
              }
            />
          )
        ) : null}
      </tbody>
    </table>
  );
}

function RefundsTable({
  rows,
  onReview,
  loading,
  failed,
}: {
  rows: AdminRefundRow[];
  onReview: (id: string) => void;
  loading: boolean;
  failed: boolean;
}) {
  return (
    <table className="min-w-full text-left text-sm">
      <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
        <tr>
          <th className="px-5 py-3 font-semibold">Refund</th>
          <th className="px-5 py-3 font-semibold">Careseeker</th>
          <th className="px-5 py-3 font-semibold">Amount</th>
          <th className="px-5 py-3 font-semibold">Reason</th>
          <th className="px-5 py-3 font-semibold">Status</th>
          <th className="px-5 py-3 font-semibold">Action</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => {
          const status = refundStatusStyles[item.status];
          return (
            <tr key={item.id} className="border-t border-[#EEF2F7] text-navy/80">
              <td className="px-5 py-4">
                <p className="font-semibold text-navy">{item.code}</p>
                <p className="text-xs text-navy/45">{item.bookingCode}</p>
              </td>
              <td className="px-5 py-4">
                <PersonCell
                  name={item.careseekerName}
                  initials={item.careseekerInitials}
                />
              </td>
              <td className="px-5 py-4 font-semibold text-navy">
                {item.amountLabel}
              </td>
              <td className="max-w-xs px-5 py-4 text-navy/70">{item.reason}</td>
              <td className="px-5 py-4">
                <StatusPill {...status} />
              </td>
              <td className="px-5 py-4">
                {item.status === "waiting_approval" ? (
                  <button
                    type="button"
                    onClick={() => onReview(item.id)}
                    className="text-sm font-semibold text-brand-blue hover:underline"
                  >
                    Review refund
                  </button>
                ) : (
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand-blue hover:underline"
                  >
                    View
                  </button>
                )}
              </td>
            </tr>
          );
        })}
        {rows.length === 0 ? (
          loading ? (
            <AdminTableBodySkeleton columns={6} rows={6} withAvatar />
          ) : (
            <EmptyRow
              colSpan={6}
              label={
                failed
                  ? "No refunds to show."
                  : "No refunds match these filters."
              }
            />
          )
        ) : null}
      </tbody>
    </table>
  );
}

function EmptyRow({ colSpan, label }: { colSpan: number; label: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-12 text-center text-sm text-navy/45">
        {label}
      </td>
    </tr>
  );
}
