import { backendDownload, backendFetch } from "@/lib/backend-api";
import type {
  LooseRecord,
  PaymentsListData,
  RefundsListData,
  TransactionsSummaryData,
  WithdrawalDetailData,
  WithdrawalsListData,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminWithdrawals(query?: {
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<WithdrawalsListData>("/admin/transactions/withdrawals", {
    query,
  });
}

export function getAdminWithdrawal(id: string) {
  return backendFetch<WithdrawalDetailData>(
    `/admin/transactions/withdrawals/${id}`,
  );
}

export function approveAdminWithdrawal(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(
    `/admin/transactions/withdrawals/${id}/approve`,
    { method: "POST", body: body ?? {} },
  );
}

export function declineAdminWithdrawal(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(
    `/admin/transactions/withdrawals/${id}/decline`,
    { method: "POST", body: body ?? {} },
  );
}

/** T7 — payments tab */
export function getAdminPayments(query?: {
  status?: string;
  q?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<PaymentsListData>("/admin/transactions/payments", {
    query,
  });
}

/** T8 — refunds tab */
export function getAdminRefunds(query?: {
  q?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<RefundsListData>("/admin/transactions/refunds", {
    query,
  });
}

/** T9 — summary cards */
export function getAdminTransactionsSummary(query?: {
  from?: string;
  to?: string;
}) {
  return backendFetch<TransactionsSummaryData>("/admin/transactions/summary", {
    query,
  });
}

/** T11 — CSV export of withdrawals, earnings, payments or refunds */
export function exportAdminTransactions(query: {
  type: "withdrawals" | "earnings" | "payments" | "refunds";
  from?: string;
  to?: string;
}) {
  return backendDownload("/admin/transactions/export", { query });
}
