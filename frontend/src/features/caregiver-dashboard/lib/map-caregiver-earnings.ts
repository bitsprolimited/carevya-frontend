import type {
  EarningsBookingRow,
  EarningsBookingStatus,
  PayoutAccount,
  PayoutHistoryEntry,
} from "@/features/caregiver-dashboard/types/earnings";
import {
  formatIsoDateLabel,
  formatNairaFromKobo,
  koboToNaira,
  num,
  pick,
  recordAt,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";

export type EarningsSummaryView = {
  totalEarned: number;
  onHold: number;
  available: number;
  paidOut: number;
  availableToWithdraw: number;
};

export function mapEarningsSummary(
  summary: Record<string, unknown> | undefined,
): EarningsSummaryView {
  const gross = koboToNaira(
    pick(summary, "grossEarnings", "totalEarned", "totalEarnedKobo"),
  );
  const onHold = koboToNaira(
    pick(summary, "paymentOnHold", "onHold", "heldKobo"),
  );
  const available = koboToNaira(
    pick(summary, "availableBalance", "netEarnings", "availableKobo"),
  );
  const paidOut = koboToNaira(pick(summary, "paidOut", "paidOutKobo"));
  const availableToWithdraw = koboToNaira(
    pick(summary, "availableToWithdraw", "withdrawableKobo"),
  );
  return {
    totalEarned: gross || available + onHold + paidOut,
    onHold,
    available: available || availableToWithdraw,
    paidOut,
    availableToWithdraw: availableToWithdraw || available,
  };
}

function mapEarningStatus(value: unknown): EarningsBookingStatus {
  const raw = str(value, "held").toLowerCase();
  if (raw.includes("paid")) return "paid_out";
  if (raw.includes("available") || raw.includes("released")) return "available";
  return "held";
}

export function mapEarningsBookingRow(
  raw: Record<string, unknown>,
  index = 0,
): EarningsBookingRow {
  const payment = recordAt(raw, "payment") ?? raw;
  const bookingPrice = koboToNaira(
    pick(payment, "bookingPriceKobo", "priceKobo", "grossKobo", "amountKobo"),
  );
  const commission = koboToNaira(
    pick(payment, "commissionKobo", "feeKobo", "totalCommission"),
  );
  const youGet = koboToNaira(
    pick(payment, "netKobo", "youGetKobo", "caregiverAmountKobo"),
  );

  return {
    id: str(pick(raw, "id", "bookingId"), `earn-${index}`),
    dateLabel: formatIsoDateLabel(
      str(pick(raw, "date", "earnedAt", "createdAt"), ""),
    ),
    careseekerName: str(
      pick(raw, "careseekerName", "bookedByName", "clientName"),
      "Careseeker",
    ),
    reference: str(
      pick(raw, "referenceLabel", "reference"),
      str(pick(raw, "referenceNumber"), "—"),
    ),
    arrangement: str(
      pick(raw, "arrangementLabel", "arrangement", "serviceLabel"),
      "—",
    ),
    bookingPrice: bookingPrice || youGet + commission,
    commission,
    youGet: youGet || bookingPrice - commission,
    status: mapEarningStatus(pick(raw, "status", "payoutStatus")),
  };
}

export function mapPayoutAccount(
  raw: Record<string, unknown> | null | undefined,
): PayoutAccount | null {
  if (!raw) return null;
  const accountNumber = str(pick(raw, "accountNumber"), "");
  if (!accountNumber) return null;
  const last4 = accountNumber.slice(-4);
  const bankName = str(pick(raw, "bankName", "bank"), "Bank");
  return {
    bankCode: str(pick(raw, "bankCode"), ""),
    bankName,
    bankShortName: str(pick(raw, "bankShortName", "bankShort"), bankName),
    accountNumber,
    accountName: str(pick(raw, "accountName"), "—"),
    last4,
    verified: Boolean(pick(raw, "verified", "isVerified") ?? false),
  };
}

export function mapPayoutHistoryEntry(
  raw: Record<string, unknown>,
  index = 0,
): PayoutHistoryEntry {
  const amount = koboToNaira(pick(raw, "amountKobo", "amount"));
  const statusRaw = str(pick(raw, "status"), "paid").toLowerCase();
  return {
    id: str(pick(raw, "id"), `wd-${index}`),
    amount,
    bankShortName: str(pick(raw, "bankShortName", "bankShort"), "Bank"),
    last4: str(pick(raw, "accountLast4", "last4"), "----"),
    status: statusRaw === "processing" || statusRaw === "pending"
      ? "processing"
      : "paid",
    dateLabel: formatIsoDateLabel(
      str(pick(raw, "paidAt", "createdAt", "requestedAt"), ""),
    ),
  };
}

export function mapBankOptions(
  list: Array<Record<string, unknown>> | undefined,
) {
  if (!list?.length) return [];
  return list.map((bank) => ({
    code: str(pick(bank, "code", "bankCode"), ""),
    name: str(pick(bank, "name", "bankName"), "Bank"),
    shortName: str(
      pick(bank, "shortName", "bankShortName"),
      str(pick(bank, "name", "bankName"), "Bank"),
    ),
  }));
}