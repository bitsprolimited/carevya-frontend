import {
  asArray,
  asRecord,
  formatDateLabel,
  formatNaira,
  initialsFromName,
  num,
  str,
} from "@/features/admin-dashboard/services/admin-mappers";
import type { LooseRecord } from "@/features/admin-dashboard/services/admin-types";
import type {
  AdminBookingListItem,
  AdminBookingListStatus,
  AdminPaymentStatus,
} from "@/features/admin-dashboard/data/bookings-mock";
import type {
  AdminCaregiverListItem,
  AdminCaregiverStatus,
} from "@/features/admin-dashboard/data/caregivers-mock";
import type {
  AdminCareseekerListItem,
  AdminCareseekerStatus,
} from "@/features/admin-dashboard/data/careseekers-mock";
import type { AdminLogListItem } from "@/features/admin-dashboard/data/logs-mock";
import type {
  AdminNotificationCategory,
  AdminNotificationItem,
  AdminNotificationTone,
} from "@/features/admin-dashboard/data/notifications-mock";
import type {
  AdminReportListItem,
  ReportStatus,
} from "@/features/admin-dashboard/data/reports-mock";
import type {
  AdminTeamMember,
  AdminTeamRole,
} from "@/features/admin-dashboard/data/team-mock";
import type {
  SupportChannel,
  SupportListItem,
  SupportTicketKind,
  SupportTicketStatus,
} from "@/features/admin-dashboard/data/support-mock";
import type {
  AdminPaymentRow,
  AdminRefundRow,
  AdminWithdrawalRow,
  PaymentStatus,
  RefundStatus,
  WithdrawalStatus,
} from "@/features/admin-dashboard/data/transactions-mock";
import type { TransactionsSummaryData } from "@/features/admin-dashboard/services/admin-types";
import type {
  VerificationListItem,
  VerificationListStatus,
} from "@/features/admin-dashboard/data/verifications-mock";

/* ------------------------------------------------------------------ */
/* Generic helpers                                                     */
/* ------------------------------------------------------------------ */

export function textOf(value: unknown, fallback = ""): string {
  if (Array.isArray(value)) {
    const joined = value
      .map((item) => textOf(item))
      .filter(Boolean)
      .join(", ");
    return joined || fallback;
  }
  if (value && typeof value === "object") {
    const record = value as LooseRecord;
    return str(
      record.label ?? record.name ?? record.title ?? record.fullName,
      fallback,
    );
  }
  return str(value, fallback);
}

/** First non-empty value among `keys`, rendered as text (arrays are joined). */
export function pickText(
  record: LooseRecord,
  keys: string[],
  fallback = "",
): string {
  for (const key of keys) {
    const value = record[key];
    if (value === undefined || value === null || value === "") continue;
    const text = textOf(value);
    if (text) return text;
  }
  return fallback;
}

/** Looks on the record itself, then inside the listed nested records. */
export function pickDeep(
  record: LooseRecord,
  keys: string[],
  nests: string[] = [],
  fallback = "",
): string {
  const direct = pickText(record, keys);
  if (direct) return direct;
  for (const nest of nests) {
    const child = record[nest];
    if (child && typeof child === "object" && !Array.isArray(child)) {
      const value = pickText(child as LooseRecord, keys);
      if (value) return value;
    }
  }
  return fallback;
}

export function personName(
  record: LooseRecord,
  nests: string[] = [],
  flatKeys: string[] = [],
): string {
  const flat = flatKeys.length ? pickText(record, flatKeys) : "";
  if (flat) return flat;
  const direct = pickDeep(
    record,
    ["fullName", "name", "displayName"],
    nests,
  );
  if (direct) return direct;
  for (const source of [record, ...nests.map((nest) => asRecord(record[nest]))]) {
    const first = pickText(source, ["firstName", "first_name"]);
    const last = pickText(source, ["lastName", "last_name"]);
    const joined = `${first} ${last}`.trim();
    if (joined) return joined;
  }
  return "";
}

export function normStatus(value: unknown): string {
  return str(value).trim().toLowerCase().replace(/[\s-]+/g, "_");
}

export function rowId(row: LooseRecord): string {
  return pickText(row, ["id", "_id", "uuid"]);
}

export function safeInitials(name: string): string {
  return initialsFromName(name) || "?";
}

export function shortDate(value: unknown): string {
  const raw = str(value);
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function dayGroupOf(value: unknown): "Today" | "Yesterday" | "Earlier" {
  const date = new Date(str(value));
  if (Number.isNaN(date.getTime())) return "Earlier";
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const day = 24 * 60 * 60 * 1000;
  const time = date.getTime();
  if (time >= startOfToday) return "Today";
  if (time >= startOfToday - day) return "Yesterday";
  return "Earlier";
}

function timeOnly(value: unknown): string {
  const raw = str(value);
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function roleLabel(value: unknown): "Careseeker" | "Caregiver" {
  return normStatus(value).includes("caregiver") ? "Caregiver" : "Careseeker";
}

/* ------------------------------------------------------------------ */
/* Verifications                                                       */
/* ------------------------------------------------------------------ */

export function mapVerificationStatus(value: unknown): VerificationListStatus {
  const status = normStatus(value);
  if (status === "approved" || status === "verified" || status === "active") {
    return "approved";
  }
  if (status === "rejected" || status === "declined") return "rejected";
  // submitted / in_review / needs_info / overdue / pending → pending
  return "pending";
}

const PASSED_CHECK = new Set([
  "verified",
  "passed",
  "clear",
  "confirmed",
  "checked",
  "approved",
  "done",
]);

export function mapVerificationRow(row: LooseRecord): VerificationListItem {
  const nests = ["applicant", "caregiver", "user", "profile"];
  const name = personName(row, nests) || "Unnamed applicant";
  let checksDone = 0;
  let checksTotal = 0;
  if (Array.isArray(row.checks)) {
    const checks = asArray(row.checks);
    checksTotal = checks.length;
    checksDone = checks.filter((check) =>
      PASSED_CHECK.has(normStatus(check.status)),
    ).length;
  } else {
    const checks = asRecord(row.checks ?? row.progress);
    checksDone = num(
      row.checksDone ?? checks.done ?? checks.completed ?? checks.passed,
      0,
    );
    checksTotal = num(
      row.checksTotal ?? checks.total ?? checks.required,
      checksDone > 0 ? Math.max(checksDone, 5) : 5,
    );
  }
  return {
    id: rowId(row),
    name,
    email: pickDeep(row, ["email"], nests),
    initials: safeInitials(name),
    careType: pickDeep(
      row,
      ["careTypeLabel", "careType", "category", "specialization"],
      ["services", ...nests],
      "—",
    ),
    arrangement: pickDeep(
      row,
      ["arrangement", "arrangements", "workArrangement"],
      ["services", ...nests],
    ),
    checksDone,
    checksTotal,
    checksNote: pickText(row, ["checksNote", "note", "summary"]),
    area: pickDeep(
      row,
      ["area", "areas", "location", "city", "state"],
      ["services", ...nests],
      "—",
    ),
    status: mapVerificationStatus(row.status),
    appliedAt: pickText(row, ["submittedAt", "appliedAt", "createdAt"]),
  };
}

/* ------------------------------------------------------------------ */
/* Caregivers                                                          */
/* ------------------------------------------------------------------ */

export function mapCaregiverStatus(value: unknown): AdminCaregiverStatus {
  const status = normStatus(value);
  if (status.includes("suspend")) return "suspended";
  if (
    status.includes("deactiv") ||
    status.includes("delet") ||
    status.includes("inactive") ||
    status.includes("disabled")
  ) {
    return "deactivated";
  }
  return "active"; // approved / active / verified
}

export function mapCaregiverRow(row: LooseRecord): AdminCaregiverListItem {
  const nests = ["user", "profile", "caregiver"];
  const name = personName(row, nests) || "Unnamed caregiver";
  const earnings = asRecord(row.earnings);
  return {
    id: rowId(row),
    name,
    initials: safeInitials(name),
    careType: pickDeep(
      row,
      ["careTypeLabel", "careType", "category", "specialization"],
      ["services", ...nests],
      "—",
    ),
    arrangements: pickDeep(
      row,
      ["arrangements", "arrangement", "workArrangements"],
      ["services", ...nests],
    ),
    bookings: num(
      row.bookings ??
        row.bookingsCount ??
        row.bookingCount ??
        row.totalBookings ??
        asRecord(row.counts).bookings,
      0,
    ),
    totalEarnedLabel: formatNaira(
      row.totalEarned ??
        row.totalEarnings ??
        earnings.total ??
        earnings.totalEarned ??
        0,
    ),
    status: mapCaregiverStatus(row.status ?? row.accountStatus),
  };
}

/* ------------------------------------------------------------------ */
/* Careseekers                                                         */
/* ------------------------------------------------------------------ */

export function mapCareseekerStatus(value: unknown): AdminCareseekerStatus {
  const status = normStatus(value);
  if (status.includes("suspend")) return "suspended";
  if (status.includes("deletion") || status.includes("delete")) {
    return "deletion_requested";
  }
  if (status.includes("report")) return "open_report";
  return "active";
}

export function mapCareseekerRow(row: LooseRecord): AdminCareseekerListItem {
  const nests = ["user", "profile", "careseeker"];
  const name = personName(row, nests) || "Unnamed careseeker";
  const recipients = asArray(row.recipients ?? row.lovedOnes);
  const firstRecipient = recipients[0] ?? asRecord(row.recipient ?? row.lovedOne);
  const recipientName =
    pickText(row, ["caringForName", "recipientName", "lovedOneName"]) ||
    personName(firstRecipient) ||
    "—";
  const recipientDetail =
    pickText(row, ["caringForDetail", "recipientDetail"]) ||
    [
      pickText(firstRecipient, ["relationship", "relation"]),
      pickText(firstRecipient, ["age"]) &&
        `${pickText(firstRecipient, ["age"])} yrs`,
    ]
      .filter(Boolean)
      .join(", ");
  return {
    id: rowId(row),
    name,
    initials: safeInitials(name),
    caringForName: recipientName,
    caringForDetail: recipientDetail,
    area: pickDeep(
      row,
      ["area", "location", "city", "state"],
      [...nests, "address"],
      "—",
    ),
    bookings: num(
      row.bookings ??
        row.bookingsCount ??
        row.bookingCount ??
        row.totalBookings ??
        asRecord(row.counts).bookings,
      0,
    ),
    status: mapCareseekerStatus(row.status ?? row.accountStatus),
  };
}

/* ------------------------------------------------------------------ */
/* Bookings                                                            */
/* ------------------------------------------------------------------ */

export function mapBookingStatus(value: unknown): AdminBookingListStatus {
  const status = normStatus(value);
  if (status.includes("dispute")) return "disputed";
  if (status.includes("cancel") || status === "declined" || status === "expired") {
    return "cancelled";
  }
  if (status.includes("awaiting")) return "awaiting_completion";
  if (status === "completed" || status === "complete") return "completed";
  if (status.includes("progress") || status === "active" || status === "ongoing") {
    return "in_progress";
  }
  if (status === "confirmed" || status === "accepted" || status === "paid") {
    return "confirmed";
  }
  return "pending";
}

export function mapPaymentStatus(value: unknown): AdminPaymentStatus {
  const status = normStatus(value);
  if (status.includes("refund")) return "refunded";
  if (status.includes("release") || status.includes("paid_out")) {
    return "released";
  }
  if (status.includes("awaiting")) return "awaiting_hold";
  if (status.includes("held") || status.includes("escrow")) return "held";
  return "not_paid";
}

export function mapBookingRow(row: LooseRecord): AdminBookingListItem {
  const id = rowId(row);
  const careseeker = asRecord(row.careseeker ?? row.client);
  const caregiver = asRecord(row.caregiver);
  const careseekerName =
    pickText(row, ["careseekerName", "clientName"]) ||
    personName(careseeker) ||
    "—";
  const caregiverName =
    pickText(row, ["caregiverName"]) || personName(caregiver) || "—";
  const start = row.startDate ?? row.startsAt ?? row.startAt ?? row.checkIn;
  const end = row.endDate ?? row.endsAt ?? row.endAt ?? row.checkOut;
  const explicitRange = pickText(row, ["dateRange"]);
  const range =
    explicitRange ||
    (start && end
      ? `${shortDate(start)} to ${shortDate(end)}`
      : shortDate(start ?? row.createdAt) || "—");
  const code =
    pickText(row, ["code", "reference", "bookingCode", "bookingRef", "ref"]) ||
    `#${id.slice(0, 8).toUpperCase()}`;
  const payment = asRecord(row.payment);
  return {
    id,
    code,
    serviceLabel: pickDeep(
      row,
      ["serviceLabel", "careType", "service", "arrangement"],
      ["service"],
      "—",
    ),
    dateRange: range,
    careseekerName,
    careseekerInitials: safeInitials(careseekerName),
    caregiverName,
    caregiverInitials: safeInitials(caregiverName),
    paymentStatus: mapPaymentStatus(
      row.paymentStatus ?? payment.status ?? row.escrowStatus,
    ),
    status: mapBookingStatus(row.status),
  };
}

/* ------------------------------------------------------------------ */
/* Withdrawals                                                         */
/* ------------------------------------------------------------------ */

export function mapWithdrawalStatus(value: unknown): WithdrawalStatus {
  const status = normStatus(value);
  if (status.includes("mismatch")) return "name_mismatch";
  if (status === "paid" || status === "approved" || status === "completed") {
    return "paid";
  }
  if (status === "held" || status === "declined" || status === "rejected") {
    return "held";
  }
  return "in_review"; // requested / pending / in_review
}

export function mapWithdrawalRow(row: LooseRecord): AdminWithdrawalRow {
  const id = rowId(row);
  const caregiver = asRecord(row.caregiver);
  const bank = asRecord(row.bank ?? row.bankAccount);
  const caregiverName =
    pickText(row, ["caregiverName"]) || personName(caregiver) || "—";
  const bankName = pickText(bank, ["bankName", "name"]) ||
    pickText(row, ["bankName"]);
  const accountNumber =
    pickText(bank, ["accountNumber", "number"]) ||
    pickText(row, ["accountNumber"]);
  const masked = accountNumber ? `**** ${accountNumber.slice(-4)}` : "";
  const bankLabel =
    pickText(row, ["bankLabel"]) ||
    [bankName, masked].filter(Boolean).join(" ") ||
    "—";
  const amount = row.amount ?? row.amountKobo ?? 0;
  const bankAccountName =
    pickText(bank, ["accountName"]) || pickText(row, ["accountName"]);
  const flags = asRecord(row.flags);
  const mismatch =
    flags.nameMismatch === true ||
    normStatus(row.status).includes("mismatch");
  const status = mismatch ? "name_mismatch" : mapWithdrawalStatus(row.status);
  return {
    id,
    code:
      pickText(row, ["code", "reference", "ref"]) ||
      `WD-${id.slice(0, 6).toUpperCase()}`,
    caregiverName,
    caregiverInitials: safeInitials(caregiverName),
    amountLabel: formatNaira(amount),
    bankLabel,
    requestedLabel: formatDateLabel(row.requestedAt ?? row.createdAt),
    status,
    bankAccountName: bankAccountName || undefined,
    verifiedIdName:
      pickText(row, ["verifiedIdName", "verifiedName"]) ||
      pickText(caregiver, ["verifiedName"]) ||
      undefined,
    warning: mismatch
      ? "The account name doesn't match the caregiver's verified ID."
      : pickText(row, ["warning"]) || undefined,
  };
}

export function mapTransactionPaymentStatus(value: unknown): PaymentStatus {
  const status = normStatus(value);
  if (status === "released" || status === "settled" || status === "paid_out") {
    return "released";
  }
  if (status === "disputed" || status === "on_hold_dispute") return "disputed";
  if (
    status === "failed" ||
    status === "cancelled" ||
    status === "canceled" ||
    status === "refunded"
  ) {
    return "failed";
  }
  return "held";
}

export function mapPaymentRow(row: LooseRecord): AdminPaymentRow {
  const id = rowId(row);
  const booking = asRecord(row.booking);
  const seeker = asRecord(
    row.seeker ?? row.careseeker ?? row.family ?? row.paidBy,
  );
  const caregiver = asRecord(row.caregiver);
  const paidByName =
    pickText(row, ["paidByName", "careseekerName", "seekerName"]) ||
    personName(seeker) ||
    "—";
  const caregiverName =
    pickText(row, ["caregiverName"]) || personName(caregiver) || "—";
  const bookingCode =
    pickText(row, ["bookingCode", "bookingReference", "bookingRef"]) ||
    pickText(booking, ["reference", "code"]) ||
    "—";
  const amount =
    row.amountKobo ??
    row.grossKobo ??
    row.paidKobo ??
    row.amount ??
    row.totalKobo ??
    0;
  const commission =
    row.commissionKobo ?? row.platformFeeKobo ?? row.commission ?? 0;
  return {
    id,
    code:
      pickText(row, ["code", "reference", "ref", "dealReference"]) ||
      `PAY-${id.slice(0, 6).toUpperCase()}`,
    bookingCode,
    paidByName,
    paidByInitials: safeInitials(paidByName),
    caregiverName,
    caregiverInitials: safeInitials(caregiverName),
    amountLabel: formatNaira(amount),
    commissionLabel: formatNaira(commission),
    method:
      pickText(row, ["method", "paymentMethod", "provider", "channel"]) ||
      "Bachs",
    status: mapTransactionPaymentStatus(row.status),
    dateLabel: formatDateLabel(row.paidAt ?? row.fundedAt ?? row.createdAt),
  };
}

export function mapRefundStatus(value: unknown): RefundStatus {
  const status = normStatus(value);
  if (status === "declined" || status === "rejected" || status === "failed") {
    return "declined";
  }
  if (
    status === "waiting_approval" ||
    status === "pending" ||
    status === "requested"
  ) {
    return "waiting_approval";
  }
  return "refunded";
}

export function mapRefundRow(row: LooseRecord): AdminRefundRow {
  const id = rowId(row);
  const booking = asRecord(row.booking);
  const seeker = asRecord(row.seeker ?? row.careseeker ?? row.family);
  const caregiver = asRecord(row.caregiver);
  const report = asRecord(row.report);
  const careseekerName =
    pickText(row, ["careseekerName", "seekerName"]) ||
    personName(seeker) ||
    "—";
  const caregiverName =
    pickText(row, ["caregiverName"]) || personName(caregiver) || undefined;
  const bookingCode =
    pickText(row, ["bookingCode", "bookingReference", "bookingRef"]) ||
    pickText(booking, ["reference", "code"]) ||
    "—";
  const amount =
    row.refundedKobo ?? row.amountKobo ?? row.refundAmountKobo ?? row.amount ?? 0;
  const total = row.grossKobo ?? row.bookingTotalKobo ?? row.totalKobo;
  const caregiverGets = row.caregiverGetsKobo ?? row.netKobo;
  const commission = row.commissionKobo ?? row.commission;
  const reportCode =
    pickText(row, ["reportCode", "reportReference"]) ||
    pickText(report, ["reference", "code"]) ||
    undefined;
  return {
    id,
    code:
      pickText(row, ["code", "reference", "ref"]) ||
      `RF-${id.slice(0, 6).toUpperCase()}`,
    bookingCode,
    careseekerName,
    careseekerInitials: safeInitials(careseekerName),
    caregiverName,
    amountLabel: formatNaira(amount),
    reason:
      pickText(row, ["reason", "refundReason", "note"]) ||
      "Refunded to careseeker",
    reportCode,
    status: mapRefundStatus(row.status),
    bookingTotalLabel: total !== undefined ? formatNaira(total) : undefined,
    caregiverGetsLabel:
      caregiverGets !== undefined ? formatNaira(caregiverGets) : undefined,
    commissionLabel:
      commission !== undefined ? formatNaira(commission) : undefined,
  };
}

export type TransactionSummaryCardItem = {
  id: "held" | "released" | "commission" | "refunded";
  label: string;
  value: string;
  note: string;
  tone: "amber" | "emerald" | "blue" | "orange";
};

function readSummaryCard(
  cards: LooseRecord,
  keys: string[],
): { amount: unknown; count?: number; note?: string } {
  for (const key of keys) {
    const raw = cards[key];
    if (raw === undefined || raw === null) continue;
    if (typeof raw === "number" || typeof raw === "string") {
      return { amount: raw };
    }
    const obj = asRecord(raw);
    const amount =
      obj.amountKobo ?? obj.totalKobo ?? obj.kobo ?? obj.amount ?? obj.total ?? 0;
    const countVal = obj.count ?? obj.bookingsCount ?? obj.bookings;
    const count =
      typeof countVal === "number" && Number.isFinite(countVal)
        ? countVal
        : undefined;
    const note = pickText(obj, ["note", "subtitle", "description"]) || undefined;
    return { amount, count, note };
  }
  return { amount: 0 };
}

export function mapTransactionSummaryCards(
  data: TransactionsSummaryData | null | undefined,
): TransactionSummaryCardItem[] {
  const cards = asRecord(data?.cards ?? data);
  const held = readSummaryCard(cards, ["held", "heldKobo", "inEscrow"]);
  const released = readSummaryCard(cards, ["released", "releasedKobo"]);
  const commission = readSummaryCard(cards, ["commission", "commissionKobo"]);
  const refunded = readSummaryCard(cards, ["refunded", "refundedKobo"]);

  return [
    {
      id: "held",
      label: "Held until care is confirmed",
      value: formatNaira(held.amount),
      note:
        held.note ??
        (held.count !== undefined
          ? `${held.count} booking${held.count === 1 ? "" : "s"}, released on confirmation`
          : "Released after care is confirmed"),
      tone: "amber",
    },
    {
      id: "released",
      label: "Released to caregivers",
      value: formatNaira(released.amount),
      note:
        released.note ??
        (released.count !== undefined
          ? `From ${released.count} completed booking${released.count === 1 ? "" : "s"}`
          : "90% of completed bookings"),
      tone: "emerald",
    },
    {
      id: "commission",
      label: "Commission earned (10%)",
      value: formatNaira(commission.amount),
      note:
        commission.note ??
        (commission.count !== undefined
          ? `From ${commission.count} completed booking${commission.count === 1 ? "" : "s"}`
          : "Platform fee on completed care"),
      tone: "blue",
    },
    {
      id: "refunded",
      label: "Refunded",
      value: formatNaira(refunded.amount),
      note:
        refunded.note ??
        (refunded.count !== undefined
          ? `${refunded.count} refund${refunded.count === 1 ? "" : "s"} processed`
          : "Returned to careseekers"),
      tone: "orange",
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

export function mapReportStatus(value: unknown): ReportStatus {
  const status = normStatus(value);
  if (status === "resolved" || status === "closed" || status === "dismissed") {
    return "resolved";
  }
  if (
    status === "in_review" ||
    status === "investigating" ||
    status === "under_review"
  ) {
    return "investigating";
  }
  return "open";
}

export function mapReportRow(row: LooseRecord): AdminReportListItem {
  const id = rowId(row);
  const reporter = asRecord(row.reporter ?? row.raisedBy);
  const about = asRecord(row.about ?? row.subject ?? row.reportedUser);
  const booking = asRecord(row.booking);
  const raisedByName =
    pickText(row, ["raisedByName", "reporterName"]) || personName(reporter) || "—";
  const aboutName =
    pickText(row, ["aboutName", "subjectName"]) || personName(about) || "—";
  const bookingId = pickText(row, ["bookingId"]) || rowId(booking);
  return {
    id,
    code:
      pickText(row, ["code", "reference", "reportCode", "number"]) ||
      `R-${id.slice(0, 6).toUpperCase()}`,
    title: pickText(row, ["title", "categoryLabel", "category", "type", "subject"], "Report"),
    raisedByName,
    raisedByInitials: safeInitials(raisedByName),
    raisedByRole: roleLabel(
      row.raisedByRole ?? reporter.role ?? reporter.userType ?? row.reporterRole,
    ),
    aboutName,
    aboutInitials: safeInitials(aboutName),
    bookingCode:
      pickText(row, ["bookingCode"]) ||
      pickText(booking, ["code", "reference"]) ||
      (bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "—"),
    bookingId,
    openedLabel: formatDateLabel(row.createdAt ?? row.openedAt),
    status: mapReportStatus(row.status),
  };
}

/* ------------------------------------------------------------------ */
/* Support                                                             */
/* ------------------------------------------------------------------ */

export function mapSupportStatus(value: unknown): SupportTicketStatus {
  const status = normStatus(value);
  if (status === "closed") return "closed";
  if (status === "resolved" || status === "solved") return "solved";
  if (status.includes("waiting")) return "waiting_on_admin";
  if (status.includes("review") || status.includes("progress")) {
    return "in_review";
  }
  return "pending"; // open / new / pending
}

function mapChannel(value: unknown): SupportChannel {
  const channel = normStatus(value);
  if (channel.includes("email")) return "Email";
  if (channel.includes("whatsapp")) return "WhatsApp";
  if (channel.includes("phone") || channel.includes("call")) return "Phone";
  if (channel.includes("report") || channel.includes("form")) return "Report form";
  return "In-app chat";
}

export function mapSupportRow(row: LooseRecord): SupportListItem {
  const user = asRecord(row.user ?? row.participant ?? row.from ?? row.customer);
  const fromName =
    pickText(row, ["fromName", "userName"]) || personName(user) || "Unknown user";
  const kindRaw = normStatus(row.kind ?? row.type ?? row.category);
  const kind: SupportTicketKind =
    kindRaw.includes("issue") || kindRaw.includes("report") ? "issue" : "help";
  return {
    id: rowId(row),
    fromName,
    fromInitials: safeInitials(fromName),
    fromRole: roleLabel(
      row.fromRole ?? user.role ?? user.userType ?? row.userRole,
    ),
    subject: pickText(
      row,
      ["subject", "title", "lastMessagePreview", "preview", "lastMessage"],
      "(no subject)",
    ),
    kindLabel: kind === "issue" ? "Report an issue" : "Help & Support",
    kind,
    channel: mapChannel(row.channel),
    receivedLabel: formatDateLabel(
      row.lastMessageAt ?? row.updatedAt ?? row.createdAt,
    ),
    status: mapSupportStatus(row.status),
    unread:
      row.unread === true ||
      num(row.unreadCount ?? row.unreadMessages, 0) > 0,
  };
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

const NOTIFICATION_CATEGORIES: AdminNotificationCategory[] = [
  "verifications",
  "reports",
  "payments",
  "support",
  "bookings",
  "reviews",
];

const CATEGORY_TONES: Record<AdminNotificationCategory, AdminNotificationTone> = {
  reports: "danger",
  verifications: "amber",
  payments: "blue",
  support: "emerald",
  bookings: "amber",
  reviews: "violet",
};

const CATEGORY_HREFS: Record<AdminNotificationCategory, string> = {
  reports: "/admin/reports",
  verifications: "/admin/verifications",
  payments: "/admin/transactions",
  support: "/admin/support",
  bookings: "/admin/bookings",
  reviews: "/admin/caregivers",
};

export function mapNotificationCategory(value: unknown): AdminNotificationCategory {
  const raw = normStatus(value);
  const exact = NOTIFICATION_CATEGORIES.find((item) => item === raw);
  if (exact) return exact;
  if (raw.includes("verif")) return "verifications";
  if (raw.includes("report")) return "reports";
  if (raw.includes("pay") || raw.includes("withdraw") || raw.includes("refund")) {
    return "payments";
  }
  if (raw.includes("support") || raw.includes("message")) return "support";
  if (raw.includes("review")) return "reviews";
  return "bookings";
}

export function mapNotificationRow(row: LooseRecord): AdminNotificationItem {
  const category = mapNotificationCategory(row.category ?? row.type);
  const createdAt = row.createdAt ?? row.sentAt ?? row.timestamp;
  const tone = normStatus(row.tone);
  return {
    id: rowId(row),
    category,
    title: pickText(row, ["title", "heading", "subject"], "Notification"),
    body: pickText(row, ["body", "message", "description", "text"]),
    timeLabel: timeOnly(createdAt),
    dayGroup: dayGroupOf(createdAt),
    unread:
      row.unread === true ||
      row.isRead === false ||
      row.read === false ||
      (row.unread === undefined &&
        row.isRead === undefined &&
        row.read === undefined &&
        !row.readAt),
    tone: (["danger", "amber", "blue", "violet", "emerald", "rose"] as const).find(
      (item) => item === tone,
    ) ?? CATEGORY_TONES[category],
    href: pickText(row, ["href", "link", "url", "path"], CATEGORY_HREFS[category]),
  };
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

export function mapTeamRole(value: unknown): AdminTeamRole {
  const role = normStatus(value);
  if (role === "super_admin" || role === "superadmin") return "super_admin";
  if (role.includes("verification")) return "verification_admin";
  return "admin";
}

export function mapTeamRow(
  row: LooseRecord,
  currentAdminId?: string | null,
  currentAdminEmail?: string | null,
): AdminTeamMember {
  const id = rowId(row);
  const email = pickText(row, ["email"]);
  const name =
    personName(row) || (email ? (email.split("@")[0] ?? email) : "Admin");
  const status = normStatus(row.status);
  const invited =
    status === "invited" ||
    status === "pending" ||
    status === "pending_invite" ||
    row.invited === true;
  const lastActive = row.lastActiveAt ?? row.lastLoginAt ?? row.lastSeenAt;
  const invitedAt = row.invitedAt ?? row.inviteSentAt ?? row.createdAt;
  const isYou =
    (currentAdminId ? id === currentAdminId : false) ||
    (currentAdminEmail
      ? email.toLowerCase() === currentAdminEmail.toLowerCase()
      : false);
  return {
    id,
    name,
    email,
    initials: safeInitials(name),
    role: mapTeamRole(row.role),
    lastActiveLabel: invited
      ? invitedAt
        ? `Invite sent ${shortDate(invitedAt)}`
        : "Invite sent"
      : lastActive
        ? formatDateLabel(lastActive)
        : "—",
    status: invited ? "invited" : "active",
    isYou: isYou || undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Logs                                                                */
/* ------------------------------------------------------------------ */

export function mapLogRow(row: LooseRecord): AdminLogListItem {
  const actor = asRecord(row.actor);
  const entity = asRecord(row.entity);
  const resolution = normStatus(row.resolution ?? row.status);
  const resolved =
    resolution === "resolved" ||
    resolution === "closed" ||
    Boolean(row.resolvedAt);
  return {
    id: rowId(row),
    whenLabel: formatDateLabel(row.createdAt ?? row.occurredAt ?? row.timestamp),
    actor:
      pickText(row, ["actorName", "actorLabel"]) ||
      (typeof row.actor === "string" ? row.actor : "") ||
      pickText(actor, ["email", "name", "id", "type"]) ||
      pickText(row, ["actorId"], "system"),
    action: pickText(row, ["action", "event", "type"], "—"),
    entityType:
      pickText(row, ["entityType", "targetType"]) ||
      pickText(entity, ["type"], "—"),
    entityId:
      pickText(row, ["entityId", "targetId"]) || pickText(entity, ["id"], "—"),
    reason: pickText(row, ["reason", "errorCode", "message"], "—"),
    status: resolved ? "resolved" : "open",
  };
}
