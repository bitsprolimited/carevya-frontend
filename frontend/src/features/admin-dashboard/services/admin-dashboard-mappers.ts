import type {
  AdminActivityItem,
  AdminActivityStatus,
  AdminBookingStatusSlice,
  AdminBookingValuePoint,
  AdminCareTypeShare,
  AdminKpi,
  AdminPeriod,
  AdminSignupMonth,
  AdminTopArea,
  AdminVerificationQueueItem,
  AdminVerificationStatus,
} from "@/features/admin-dashboard/data/mock";
import {
  asArray,
  asRecord,
  formatNaira,
  num,
  str,
} from "@/features/admin-dashboard/services/admin-mappers";
import type {
  DashboardOverviewData,
  DashboardPeriod,
  LooseRecord,
} from "@/features/admin-dashboard/services/admin-types";
import {
  normStatus,
  personName,
  pickDeep,
  pickText,
  rowId,
  safeInitials,
} from "@/features/admin-dashboard/services/admin-view-mappers";

export const PERIOD_TO_API: Record<AdminPeriod, DashboardPeriod> = {
  this_month: "30d",
  last_month: "30d",
  this_year: "90d",
};

export type DashboardViewModel = {
  kpis: AdminKpi[];
  bookingValue: {
    series: AdminBookingValuePoint[];
    totalPaidLabel: string;
    changeLabel: string;
  };
  bookingStatus: AdminBookingStatusSlice[];
  signups: AdminSignupMonth[];
  careTypes: AdminCareTypeShare[];
  topAreas: AdminTopArea[];
  activity: AdminActivityItem[];
  verificationQueue: AdminVerificationQueueItem[];
};

const PALETTE = ["#3B82F6", "#22C55E", "#F59E0B", "#A855F7", "#EF4444", "#14B8A6"];

const STATUS_COLORS: Record<string, string> = {
  completed: "#22C55E",
  in_progress: "#3B82F6",
  upcoming: "#F59E0B",
  confirmed: "#F59E0B",
  pending: "#F59E0B",
  cancelled: "#EF4444",
  canceled: "#EF4444",
  disputed: "#A855F7",
};

/** number | array (length) | { count|total } → number, else undefined. */
function countOf(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") {
    const record = value as LooseRecord;
    const inner = record.count ?? record.total ?? record.pending;
    if (inner !== undefined) return countOf(inner);
  }
  return undefined;
}

function firstCount(
  sources: LooseRecord[],
  keys: string[],
): number | undefined {
  for (const source of sources) {
    for (const key of keys) {
      const found = countOf(source[key]);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function firstValue(sources: LooseRecord[], keys: string[]): unknown {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (value !== undefined && value !== null && value !== "") return value;
    }
  }
  return undefined;
}

function moneyLabel(value: unknown): string {
  if (value && typeof value === "object") {
    const record = value as LooseRecord;
    if (record.kobo !== undefined) {
      return formatNaira(num(record.kobo));
    }
    return formatNaira(record.amount ?? record.value ?? 0);
  }
  return formatNaira(value ?? 0);
}

function moneyNumber(record: LooseRecord, keys: string[]): number {
  for (const key of keys) {
    const value = record[key];
    if (value === undefined || value === null || value === "") continue;
    const amount = num(value);
    return key.toLowerCase().endsWith("kobo") ? amount / 100 : amount;
  }
  return 0;
}

function relativeTime(value: unknown): string {
  const raw = str(value);
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function activityStatus(value: unknown): AdminActivityStatus {
  const status = normStatus(value);
  if (status.includes("urgent")) return "urgent";
  if (status.includes("flag")) return "flagged";
  if (status.includes("complete") || status === "resolved") return "completed";
  if (status.includes("review") || status.includes("investigat")) {
    return "in_review";
  }
  if (status.includes("held") || status.includes("hold")) return "held";
  return "pending";
}

function verificationQueueStatus(value: unknown): AdminVerificationStatus {
  const status = normStatus(value);
  if (status.includes("overdue")) return "overdue";
  if (status.includes("needs_info") || status.includes("info")) {
    return "needs_info";
  }
  if (status.includes("pending") || status.includes("review")) return "pending";
  return "new";
}

function withPercents<T extends { count: number; percent: number }>(
  items: T[],
): T[] {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  return items.map((item) => ({
    ...item,
    percent:
      item.percent > 0 || total === 0
        ? item.percent
        : Math.round((item.count / total) * 100),
  }));
}

function sliceItems(raw: unknown): LooseRecord[] {
  if (Array.isArray(raw)) return asArray(raw);
  const record = asRecord(raw);
  // { completed: 22, cancelled: 4 } style maps
  return Object.entries(record)
    .filter(([, value]) => typeof value === "number")
    .map(([key, value]) => ({ id: key, label: key, count: value }));
}

function prettify(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function mapDashboardOverview(
  data: DashboardOverviewData,
): DashboardViewModel {
  const kpis = asRecord(data.kpis);
  const queues = asRecord(data.queues);
  const donut = Array.isArray(data.donut) ? {} : asRecord(data.donut);
  const sources = [queues, kpis, asRecord(data)];

  const verificationCount = firstCount(sources, [
    "verifications",
    "pendingVerifications",
    "verificationRequests",
    "verificationQueue",
  ]);
  const reportsCount = firstCount(sources, [
    "reports",
    "openReports",
    "reportsOpen",
  ]);
  const held = firstValue([kpis, queues], [
    "paymentsOnHold",
    "paymentOnHold",
    "heldAmount",
    "heldAmountKobo",
    "onHold",
    "escrowHeld",
    "held",
  ]);
  const commission = firstValue([kpis], [
    "commission",
    "commissionEarned",
    "commissionAmount",
    "commissionKobo",
  ]);

  const kpiCards: AdminKpi[] = [
    {
      id: "verifications",
      label: "Verification Requests",
      value: verificationCount !== undefined ? String(verificationCount) : "—",
      actionLabel: "Open Verification list",
      href: "/admin/verifications",
    },
    {
      id: "payments_hold",
      label: "Payment on Hold",
      value: held !== undefined ? moneyLabel(held) : "—",
      actionLabel: "View Payments",
      href: "/admin/transactions",
    },
    {
      id: "commission",
      label: "Commission",
      value: commission !== undefined ? moneyLabel(commission) : "—",
    },
    {
      id: "reports",
      label: "Reports",
      value: reportsCount !== undefined ? String(reportsCount) : "—",
      actionLabel: "Open Reports",
      href: "/admin/reports",
    },
  ];

  /* Series: booking value and sign-ups ------------------------------ */
  const rawSeries = asArray(
    Array.isArray(data.series) ? data.series : asRecord(data.series).bookings,
  );
  const explicitBookingValue = asArray(
    asRecord(data).bookingValue ?? asRecord(data.series).bookingValue,
  );
  const explicitSignups = asArray(
    asRecord(data).signups ?? asRecord(data.series).signups,
  );
  const isSignup = (row: LooseRecord) =>
    row.careseekers !== undefined || row.caregivers !== undefined;
  const valueRows = explicitBookingValue.length
    ? explicitBookingValue
    : rawSeries.filter((row) => !isSignup(row));
  const signupRows = explicitSignups.length
    ? explicitSignups
    : rawSeries.filter(isSignup);

  const labelOf = (row: LooseRecord) =>
    pickText(row, ["month", "label", "period", "bucket", "date", "day"]);
  const bookingSeries: AdminBookingValuePoint[] = valueRows.map((row) => ({
    month: labelOf(row) || "—",
    value: moneyNumber(row, [
      "value",
      "amount",
      "totalPaid",
      "bookingValue",
      "revenue",
      "valueKobo",
      "amountKobo",
    ]),
    bookings: num(row.bookings ?? row.count ?? row.bookingsCount, 0),
  }));
  const totalPaid = bookingSeries.reduce((sum, point) => sum + point.value, 0);
  const last = bookingSeries[bookingSeries.length - 1];
  const prev = bookingSeries[bookingSeries.length - 2];
  let changeLabel = "";
  if (last && prev && prev.value > 0) {
    const pct = Math.round(((last.value - prev.value) / prev.value) * 100);
    changeLabel = `${pct >= 0 ? "+" : ""}${pct}% vs ${prev.month}`;
  }

  let signups: AdminSignupMonth[] = signupRows.map((row) => ({
    month: labelOf(row) || "—",
    careseekers: num(row.careseekers, 0),
    caregivers: num(row.caregivers, 0),
  }));

  // Overview currently returns period totals on KPIs only (no per-day series).
  if (signups.length === 0) {
    const careseekers =
      firstCount([kpis, asRecord(data)], [
        "newCareSeekers",
        "newCareseekers",
        "new_careseekers",
        "careseekerSignups",
      ]) ?? 0;
    const caregivers =
      firstCount([kpis, asRecord(data)], [
        "newCaregivers",
        "new_caregivers",
        "caregiverSignups",
      ]) ?? 0;
    if (careseekers > 0 || caregivers > 0) {
      const period = str(data.period ?? kpis.period);
      const periodLabel =
        period === "7d" ? "7 days" : period === "90d" ? "90 days" : "30 days";
      signups = [{ month: periodLabel, careseekers, caregivers }];
    }
  }

  /* Donuts / shares --------------------------------------------------- */
  const statusRaw = Array.isArray(data.donut)
    ? data.donut
    : (donut.bookingStatus ?? donut.status ?? donut.statuses);
  const bookingStatus = withPercents(
    sliceItems(statusRaw).map(
      (row, index): AdminBookingStatusSlice => {
        const id = normStatus(pickText(row, ["id", "key", "status", "label"]));
        return {
          id: id || `status-${index}`,
          label: pickText(row, ["label", "name"]) || prettify(id),
          count: num(row.count ?? row.value ?? row.total, 0),
          percent: num(row.percent ?? row.percentage, 0),
          color:
            pickText(row, ["color"]) ||
            STATUS_COLORS[id] ||
            PALETTE[index % PALETTE.length]!,
        };
      },
    ),
  );

  const careRaw =
    donut.careType ?? donut.careTypes ?? asRecord(data).careTypes;
  const careTypes = withPercents(
    sliceItems(careRaw).map((row, index): AdminCareTypeShare => {
      const id = normStatus(pickText(row, ["id", "key", "careType", "label"]));
      return {
        id: id || `care-${index}`,
        label: pickText(row, ["label", "name"]) || prettify(id),
        count: num(row.count ?? row.value ?? row.total, 0),
        percent: num(row.percent ?? row.percentage, 0),
        color: pickText(row, ["color"]) || PALETTE[index % PALETTE.length]!,
      };
    }),
  );

  const areasRaw =
    asRecord(data).topAreas ?? donut.topAreas ?? asRecord(data.series).topAreas;
  const topAreas: AdminTopArea[] = asArray(areasRaw).map((row) => {
    const growthNumber = row.growth ?? row.changePercent ?? row.change;
    const growthText =
      pickText(row, ["growthLabel"]) ||
      (growthNumber !== undefined
        ? `${num(growthNumber) >= 0 ? "+" : ""}${num(growthNumber)}%`
        : "");
    return {
      name: pickText(row, ["name", "area", "label"], "—"),
      bookings: num(row.bookings ?? row.count ?? row.total, 0),
      growthLabel: growthText,
      positive: !growthText.startsWith("-"),
    };
  });

  /* Recent activity + queue ----------------------------------------- */
  const activity: AdminActivityItem[] = asArray(data.recentActivity).map(
    (row, index) => {
      const userName =
        pickText(row, ["userName", "actorName"]) ||
        personName(row, ["user", "actor"]) ||
        "—";
      return {
        id: rowId(row) || `activity-${index}`,
        activity: pickText(
          row,
          ["activity", "title", "message", "description", "action"],
          "Activity",
        ),
        userName,
        userInitials: safeInitials(userName === "—" ? "" : userName),
        timeLabel: relativeTime(row.createdAt ?? row.at ?? row.timestamp),
        status: activityStatus(row.status ?? row.tone ?? row.type),
      };
    },
  );

  const queueRaw = Array.isArray(queues.verifications)
    ? queues.verifications
    : Array.isArray(queues.verificationQueue)
      ? queues.verificationQueue
      : asRecord(data).verificationQueue;
  const verificationQueue: AdminVerificationQueueItem[] = asArray(
    Array.isArray(queueRaw) ? queueRaw : asRecord(queueRaw).items,
  ).map((row, index) => ({
    id: rowId(row) || `queue-${index}`,
    name: personName(row, ["applicant", "caregiver", "user"]) || "Applicant",
    careType: pickDeep(
      row,
      ["careTypeLabel", "careType", "category"],
      ["services", "applicant"],
      "—",
    ),
    location: pickDeep(
      row,
      ["area", "location", "city", "state"],
      ["services", "applicant"],
      "—",
    ),
    status: verificationQueueStatus(row.status),
  }));

  return {
    kpis: kpiCards,
    bookingValue: {
      series: bookingSeries,
      totalPaidLabel: formatNaira(
        firstValue([kpis], ["totalPaid", "bookingValueTotal"]) ?? totalPaid,
      ),
      changeLabel,
    },
    bookingStatus,
    signups,
    careTypes,
    topAreas,
    activity,
    verificationQueue,
  };
}
