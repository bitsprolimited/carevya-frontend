import { backendFetch } from "@/lib/backend-api";

export type AddPayoutAccountDto = {
  bankCode: string;
  accountNumber: string;
};

export type VerifyPayoutOtpDto = {
  otp: string;
};

export type CreateWithdrawalDto = {
  /** Amount in kobo */
  amount: number;
};

export type EarningsSummary = {
  currency?: string;
  unit?: string;
  feePercent?: number;
  grossEarnings?: number;
  totalCommission?: number;
  netEarnings?: number;
  paymentOnHold?: number;
  availableBalance?: number;
  pendingWithdrawals?: number;
  availableToWithdraw?: number;
  paidOut?: number;
  nextReleaseAt?: string | null;
  releaseRule?: Record<string, unknown>;
  payoutWindow?: string;
  minWithdrawal?: number;
  counts?: Record<string, unknown>;
};

/** GET /caregiver/earnings */
export function listCaregiverEarnings() {
  return backendFetch<{
    earnings: Array<Record<string, unknown>>;
    summary?: Record<string, unknown>;
  }>("/caregiver/earnings");
}

/** GET /caregiver/earnings/summary */
export function getCaregiverEarningsSummary() {
  return backendFetch<{ summary: EarningsSummary }>(
    "/caregiver/earnings/summary",
  );
}

/** GET /caregiver/earnings/statement */
export function downloadCaregiverEarningsStatement() {
  return backendFetch<string | Record<string, unknown>>(
    "/caregiver/earnings/statement",
  );
}

/** GET /caregiver/payout-account */
export function getCaregiverPayoutAccount() {
  return backendFetch<{
    payoutAccount?: Record<string, unknown> | null;
    banks?: Array<Record<string, unknown>>;
    minWithdrawal?: number;
    payoutWindow?: string;
  }>("/caregiver/payout-account");
}

/** POST /caregiver/payout-account */
export function addCaregiverPayoutAccount(body: AddPayoutAccountDto) {
  return backendFetch<Record<string, unknown>>("/caregiver/payout-account", {
    method: "POST",
    body,
  });
}

/** POST /caregiver/payout-account/verify */
export function verifyCaregiverPayoutAccount(body: VerifyPayoutOtpDto) {
  return backendFetch<Record<string, unknown>>(
    "/caregiver/payout-account/verify",
    { method: "POST", body },
  );
}

/** POST /caregiver/payout-account/resend-otp */
export function resendCaregiverPayoutOtp() {
  return backendFetch<Record<string, unknown>>(
    "/caregiver/payout-account/resend-otp",
    { method: "POST" },
  );
}

/** GET /caregiver/withdrawals */
export function listCaregiverWithdrawals() {
  return backendFetch<{
    withdrawals: Array<Record<string, unknown>>;
    balance?: Record<string, unknown>;
    minWithdrawal?: number;
    payoutWindow?: string;
  }>("/caregiver/withdrawals");
}

/** POST /caregiver/withdrawals */
export function createCaregiverWithdrawal(body: CreateWithdrawalDto) {
  return backendFetch<{
    withdrawal?: Record<string, unknown>;
    payoutWindow?: string;
    remainingAvailable?: number;
  }>("/caregiver/withdrawals", { method: "POST", body });
}