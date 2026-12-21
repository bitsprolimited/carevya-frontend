import { backendDownload, backendFetch } from "@/lib/backend-api";
import type {
  LooseRecord,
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

export function exportAdminTransactions(query: {
  type: "withdrawals" | "earnings";
  from?: string;
  to?: string;
}) {
  return backendDownload("/admin/transactions/export", { query });
}
