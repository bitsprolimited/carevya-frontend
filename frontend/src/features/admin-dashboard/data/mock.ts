export type AdminPeriod = "this_month" | "last_month" | "this_year";

export type AdminKpi = {
  id: string;
  label: string;
  value: string;
  actionLabel?: string;
  href?: string;
};

export type AdminBookingValuePoint = {
  month: string;
  value: number;
  bookings: number;
};

export type AdminBookingStatusSlice = {
  id: string;
  label: string;
  count: number;
  percent: number;
  color: string;
};

export type AdminSignupMonth = {
  month: string;
  careseekers: number;
  caregivers: number;
};

export type AdminCareTypeShare = {
  id: string;
  label: string;
  count: number;
  percent: number;
  color: string;
};

export type AdminTopArea = {
  name: string;
  bookings: number;
  growthLabel: string;
  positive: boolean;
};

export type AdminActivityStatus =
  | "held"
  | "pending"
  | "urgent"
  | "in_review"
  | "completed"
  | "flagged";

export type AdminActivityItem = {
  id: string;
  activity: string;
  userName: string;
  userInitials: string;
  timeLabel: string;
  status: AdminActivityStatus;
};

export type AdminVerificationStatus =
  | "overdue"
  | "pending"
  | "needs_info"
  | "new";

export type AdminVerificationQueueItem = {
  id: string;
  name: string;
  careType: string;
  location: string;
  status: AdminVerificationStatus;
};

export const adminNavBadges = {
  verifications: 12,
  reports: 5,
  support: 9,
} as const;

export const adminOverviewKpis: AdminKpi[] = [
  {
    id: "verifications",
    label: "Verification Requests",
    value: "12",
    actionLabel: "Open Verification list",
    href: "/admin/verifications",
  },
  {
    id: "payments_hold",
    label: "Payment on Hold",
    value: "₦1,690,000",
    actionLabel: "View Payments",
    href: "/admin/transactions",
  },
  {
    id: "commission",
    label: "Commission",
    value: "₦352,100",
  },
  {
    id: "reports",
    label: "Reports",
    value: "5",
    actionLabel: "Open Reports",
    href: "/admin/reports",
  },
];

export const adminBookingValueSeries: AdminBookingValuePoint[] = [
  { month: "Jun", value: 1_820_000, bookings: 28 },
  { month: "Jul", value: 2_140_000, bookings: 32 },
  { month: "Aug", value: 2_450_000, bookings: 36 },
  { month: "Sep", value: 2_780_000, bookings: 39 },
  { month: "Oct", value: 3_140_000, bookings: 43 },
  { month: "Nov", value: 3_521_000, bookings: 48 },
];

export const adminBookingValueSummary = {
  totalPaidLabel: "₦3,521,000",
  changeLabel: "+12% vs October",
  highlightMonth: "Nov",
};

export const adminBookingStatus: AdminBookingStatusSlice[] = [
  {
    id: "completed",
    label: "Completed",
    count: 22,
    percent: 46,
    color: "#22C55E",
  },
  {
    id: "in_progress",
    label: "In progress",
    count: 14,
    percent: 29,
    color: "#3B82F6",
  },
  {
    id: "upcoming",
    label: "Upcoming",
    count: 8,
    percent: 17,
    color: "#F59E0B",
  },
  {
    id: "cancelled",
    label: "Cancelled",
    count: 4,
    percent: 8,
    color: "#EF4444",
  },
];

export const adminSignupSeries: AdminSignupMonth[] = [
  { month: "Jan", careseekers: 42, caregivers: 28 },
  { month: "Feb", careseekers: 55, caregivers: 36 },
  { month: "Mar", careseekers: 48, caregivers: 41 },
  { month: "Apr", careseekers: 63, caregivers: 47 },
];

export const adminCareTypeShares: AdminCareTypeShare[] = [
  {
    id: "live_in",
    label: "Live-in",
    count: 18,
    percent: 38,
    color: "#3B82F6",
  },
  {
    id: "day_care",
    label: "Day care",
    count: 14,
    percent: 28,
    color: "#22C55E",
  },
  {
    id: "overnight",
    label: "Overnight",
    count: 10,
    percent: 21,
    color: "#F59E0B",
  },
  {
    id: "hourly",
    label: "Hourly",
    count: 6,
    percent: 12,
    color: "#A855F7",
  },
];

export const adminTopAreas: AdminTopArea[] = [
  { name: "Lekki", bookings: 14, growthLabel: "+18%", positive: true },
  { name: "Ikeja", bookings: 11, growthLabel: "+9%", positive: true },
  { name: "Yaba", bookings: 9, growthLabel: "+4%", positive: true },
  { name: "Surulere", bookings: 8, growthLabel: "-2%", positive: false },
  {
    name: "Victoria Island",
    bookings: 6,
    growthLabel: "+6%",
    positive: true,
  },
];

export const adminRecentActivity: AdminActivityItem[] = [
  {
    id: "1",
    activity: "Booking #CV-2061 paid",
    userName: "Chioma Eze",
    userInitials: "CE",
    timeLabel: "2m ago",
    status: "held",
  },
  {
    id: "2",
    activity: "Caregiver application submitted",
    userName: "Ibrahim Musa",
    userInitials: "IM",
    timeLabel: "18m ago",
    status: "pending",
  },
  {
    id: "3",
    activity: "Report R-124 opened",
    userName: "Ngozi Ade",
    userInitials: "NA",
    timeLabel: "41m ago",
    status: "urgent",
  },
  {
    id: "4",
    activity: "Withdrawal requested",
    userName: "Tunde Balogun",
    userInitials: "TB",
    timeLabel: "1h ago",
    status: "in_review",
  },
  {
    id: "5",
    activity: "Care completed",
    userName: "Amaka Okonkwo",
    userInitials: "AO",
    timeLabel: "2h ago",
    status: "completed",
  },
  {
    id: "6",
    activity: "Review flagged",
    userName: "Fatima Bello",
    userInitials: "FB",
    timeLabel: "3h ago",
    status: "flagged",
  },
];

export const adminVerificationQueue: AdminVerificationQueueItem[] = [
  {
    id: "v1",
    name: "Grace Okafor",
    careType: "Clinical",
    location: "Lekki",
    status: "overdue",
  },
  {
    id: "v2",
    name: "Miracle Brendan",
    careType: "Non-clinical",
    location: "Ikeja",
    status: "pending",
  },
  {
    id: "v3",
    name: "Halima Yusuf",
    careType: "Personal / specialized",
    location: "Yaba",
    status: "needs_info",
  },
  {
    id: "v4",
    name: "David Okorie",
    careType: "Clinical",
    location: "Surulere",
    status: "new",
  },
];

export const adminActivityStatusStyles: Record<
  AdminActivityStatus,
  { label: string; className: string }
> = {
  held: {
    label: "Held",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  pending: {
    label: "Pending",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  urgent: {
    label: "Urgent",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
  in_review: {
    label: "In review",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  flagged: {
    label: "Flagged",
    className: "bg-orange-50 text-orange-700 ring-orange-200",
  },
};

export const adminVerificationStatusStyles: Record<
  AdminVerificationStatus,
  { label: string; className: string }
> = {
  overdue: {
    label: "Overdue",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  needs_info: {
    label: "Needs info",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  new: {
    label: "New",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
};
