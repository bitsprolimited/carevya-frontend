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
  formatNairaFromKobo,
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

function isKoboKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower.endsWith("kobo") ||
    lower === "gmv" ||
    lower === "commission" ||
    lower === "held" ||
    lower === "onhold" ||
    lower === "escrowheld"
  );
}

function moneyLabel(value: unknown, keyHint = ""): string {
  if (value && typeof value === "object") {
    const record = value as LooseRecord;
    if (record.kobo !== undefined) {
      return formatNairaFromKobo(record.kobo);
    }
    return formatNaira(record.amount ?? record.value ?? 0);
  }
  if (keyHint && isKoboKey(keyHint)) {
    return formatNairaFromKobo(value ?? 0);
  }
  return formatNaira(value ?? 0);
}

function moneyNumber(record: LooseRecord, keys: string[]): number {
  for (const key of keys) {
    const value = record[key];
    if (value === undefined || value === null || value === "") continue;
    if (typeof value === "object") {
      const nested = value as LooseRecord;
      if (nested.kobo !== undefined) return num(nested.kobo) / 100;
      return num(nested.amount ?? nested.value ?? 0);
    }
    const amount = num(value);
    return isKoboKey(key) ? amount / 100 : amount;
  }
  return 0;
}

function firstMoneyLabel(
  sources: LooseRecord[],
  keys: string[],
): string | undefined {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (value === undefined || value === null || value === "") continue;
      return moneyLabel(value, key);
    }
  }
  return undefined;
}

function periodLabelOf(period: unknown): string {
  const value = str(period);
  if (value === "7d") return "7 days";
  if (value === "90d") return "90 days";
  return "30 days";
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
    "pending",
  ]);
  const reportsCount = firstCount(sources, [
    "reports",
    "openReports",
    "reportsOpen",
    "open",
  ]);
  const heldLabel = firstMoneyLabel([kpis, queues], [
    "paymentsOnHold",
    "paymentOnHold",
    "paymentsOnHoldKobo",
    "heldAmount",
    "heldAmountKobo",
    "onHold",
    "onHoldKobo",
    "escrowHeld",
    "escrowHeldKobo",
    "held",
    "heldKobo",
  ]);
  const commissionLabel = firstMoneyLabel([kpis], [
    "commission",
    "commissionEarned",
    "commissionAmount",
    "commissionKobo",
    "platformCommission",
    "fees",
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
      value: heldLabel ?? "—",
      actionLabel: "View Payments",
      href: "/admin/transactions",
    },
    {
      id: "commission",
      label: "Commission",
      value: commissionLabel ?? "—",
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
  const seriesRecord = asRecord(data.series);
  const rawSeries = asArray(
    Array.isArray(data.series)
      ? data.series
      : (seriesRecord.bookings ?? seriesRecord.days ?? seriesRecord.points),
  );
  const explicitBookingValue = asArray(
    asRecord(data).bookingValue ?? seriesRecord.bookingValue,
  );
  const explicitSignups = asArray(
    asRecord(data).signups ?? seriesRecord.signups,
  );
  const isSignup = (row: LooseRecord) =>
    row.careseekers !== undefined ||
    row.caregivers !== undefined ||
    row.newCareSeekers !== undefined ||
    row.newCaregivers !== undefined;
  const isBookingDay = (row: LooseRecord) =>
    row.gmv !== undefined ||
    row.gmvKobo !== undefined ||
    row.bookings !== undefined ||
    row.completed !== undefined ||
    row.commission !== undefined ||
    row.commissionKobo !== undefined;
  const valueRows = explicitBookingValue.length
    ? explicitBookingValue
    : rawSeries.filter((row) => isBookingDay(row) || !isSignup(row));
  const signupRows = explicitSignups.length
    ? explicitSignups
    : rawSeries.filter(isSignup);

  const labelOf = (row: LooseRecord) => {
    const raw = pickText(row, [
      "month",
      "label",
      "period",
      "bucket",
      "date",
      "day",
    ]);
    if (!raw) return "—";
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
      const date = new Date(raw);
      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        });
      }
    }
    return raw;
  };

  let bookingSeries: AdminBookingValuePoint[] = valueRows.map((row) => ({
    month: labelOf(row) || "—",
    value: moneyNumber(row, [
      "gmv",
      "gmvKobo",
      "value",
      "amount",
      "totalPaid",
      "bookingValue",
      "revenue",
      "valueKobo",
      "amountKobo",
      "grossMerchandiseValue",
    ]),
    bookings: num(
      row.bookings ?? row.count ?? row.bookingsCount ?? row.totalBookings,
      0,
    ),
  }));
  // Drop all-zero placeholder rows when the API sent an empty series shape.
  if (
    bookingSeries.length > 0 &&
    bookingSeries.every((point) => point.value === 0 && point.bookings === 0)
  ) {
    bookingSeries = [];
  }

  let totalPaid = bookingSeries.reduce((sum, point) => sum + point.value, 0);
  const last = bookingSeries[bookingSeries.length - 1];
  const prev = bookingSeries[bookingSeries.length - 2];
  let changeLabel = "";
  if (last && prev && prev.value > 0) {
    const pct = Math.round(((last.value - prev.value) / prev.value) * 100);
    changeLabel = `${pct >= 0 ? "+" : ""}${pct}% vs ${prev.month}`;
  }

  const kpiGmvLabel = firstMoneyLabel([kpis, asRecord(data)], [
    "gmv",
    "gmvKobo",
    "totalGmv",
    "totalGmvKobo",
    "totalPaid",
    "totalPaidKobo",
    "bookingValueTotal",
    "bookingValue",
    "grossMerchandiseValue",
  ]);
  const kpiBookings =
    firstCount([kpis, asRecord(data)], [
      "bookings",
      "totalBookings",
      "bookingCount",
      "bookingsCount",
    ]) ?? 0;

  // Same pattern as sign-ups: period GMV total when there is no daily series.
  if (bookingSeries.length === 0 && (kpiGmvLabel || kpiBookings > 0)) {
    const gmvNaira = moneyNumber(kpis, [
      "gmv",
      "gmvKobo",
      "totalGmv",
      "totalGmvKobo",
      "totalPaid",
      "totalPaidKobo",
      "bookingValueTotal",
      "bookingValue",
      "grossMerchandiseValue",
    ]);
    totalPaid = gmvNaira;
    bookingSeries = [
      {
        month: periodLabelOf(data.period ?? kpis.period),
        value: gmvNaira,
        bookings: kpiBookings,
      },
    ];
  }

  let signups: AdminSignupMonth[] = signupRows.map((row) => ({
    month: labelOf(row) || "—",
    careseekers: num(
      row.careseekers ?? row.newCareSeekers ?? row.newCareseekers,
      0,
    ),
    caregivers: num(row.caregivers ?? row.newCaregivers, 0),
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
      signups = [
        {
          month: periodLabelOf(data.period ?? kpis.period),
          careseekers,
          caregivers,
        },
      ];
    }
  }

  /* Donuts / shares --------------------------------------------------- */
  const statusRaw = Array.isArray(data.donut)
    ? data.donut
    : (donut.bookingStatus ??
      donut.byStatus ??
      donut.status ??
      donut.statuses ??
      donut.bookingStatuses ??
      // Flat `{ completed: n, cancelled: n }` maps — numeric entries only.
      (Object.keys(donut).length > 0 ? donut : undefined));
  let bookingStatus = withPercents(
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

  // Derive completed vs other from daily series when donut is missing.
  if (bookingStatus.length === 0 && valueRows.length > 0) {
    const completed = valueRows.reduce(
      (sum, row) => sum + num(row.completed ?? row.completedBookings, 0),
      0,
    );
    const bookings = valueRows.reduce(
      (sum, row) =>
        sum + num(row.bookings ?? row.count ?? row.bookingsCount, 0),
      0,
    );
    if (completed > 0 || bookings > 0) {
      const other = Math.max(0, bookings - completed);
      bookingStatus = withPercents(
        [
          {
            id: "completed",
            label: "Completed",
            count: completed,
            percent: 0,
            color: STATUS_COLORS.completed!,
          },
          {
            id: "other",
            label: "Other",
            count: other,
            percent: 0,
            color: STATUS_COLORS.in_progress!,
          },
        ].filter((slice) => slice.count > 0),
      );
    }
  }

  const careRaw =
    donut.careType ??
    donut.careTypes ??
    donut.byCareType ??
    donut.byCareTypes ??
    asRecord(data).careTypes ??
    asRecord(data).byCareType ??
    kpis.careTypes ??
    kpis.byCareType;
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
    asRecord(data).topAreas ??
    asRecord(data).areas ??
    donut.topAreas ??
    donut.areas ??
    donut.byArea ??
    donut.byAreas ??
    seriesRecord.topAreas ??
    kpis.topAreas;
  const topAreas: AdminTopArea[] = (
    Array.isArray(areasRaw) ? asArray(areasRaw) : sliceItems(areasRaw)
  ).map((row) => {
    const growthNumber = row.growth ?? row.changePercent ?? row.change;
    const growthText =
      pickText(row, ["growthLabel"]) ||
      (growthNumber !== undefined
        ? `${num(growthNumber) >= 0 ? "+" : ""}${num(growthNumber)}%`
        : "");
    return {
      name: pickText(row, ["name", "area", "label", "city", "lga"], "—"),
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
      totalPaidLabel: kpiGmvLabel ?? formatNaira(totalPaid),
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
