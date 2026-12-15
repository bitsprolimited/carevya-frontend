export type AdminBookingListStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "awaiting_completion"
  | "completed"
  | "cancelled"
  | "disputed";

export type AdminPaymentStatus =
  | "held"
  | "released"
  | "not_paid"
  | "refunded"
  | "awaiting_hold";

export type AdminBookingListItem = {
  id: string;
  code: string;
  serviceLabel: string;
  dateRange: string;
  careseekerName: string;
  careseekerInitials: string;
  caregiverName: string;
  caregiverInitials: string;
  paymentStatus: AdminPaymentStatus;
  status: AdminBookingListStatus;
};

export type AdminBookingStep = {
  id: string;
  label: string;
  detail: string;
  state: "done" | "current" | "upcoming";
  warning?: string;
};

export type AdminBookingTimelineItem = {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  tone: "success" | "warning" | "danger" | "info" | "muted";
};

export type AdminBookingDetail = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  headerStatusLabel: string;
  headerStatusTone: "warning" | "success" | "danger" | "info";
  lifecycle: "awaiting_confirmation" | "completed" | "refunded" | "closed";
  steps: AdminBookingStep[];
  careseeker: {
    name: string;
    initials: string;
    relation: string;
    phone: string;
  };
  caregiver: {
    name: string;
    initials: string;
    detail: string;
    phone: string;
  };
  lovedOne: {
    name: string;
    detail: string;
    profileHref?: string;
  };
  careNeeded: string;
  arrangement: string;
  homeAddress: string;
  checkInOut: string;
  payment: {
    badge: string;
    badgeTone: "held" | "released" | "refunded";
    agreedPriceLabel: string;
    commissionLabel: string;
    caregiverPayoutLabel: string;
    paidByLabel: string;
    refundedLabel?: string;
  };
  timeline: AdminBookingTimelineItem[];
  refundSummary?: {
    refundToLabel: string;
    caregiverGetsLabel: string;
    commissionLabel: string;
    totalHeldLabel: string;
  };
  completeSummary?: {
    releaseToLabel: string;
    commissionLabel: string;
    totalHeldLabel: string;
  };
  refundedByNote?: string;
};

export const bookingPeriodFilters = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
] as const;

export const completeReasons = [
  "Careseeker didn't reply within 3 days",
  "No open dispute and care was delivered",
  "Both parties confirmed offline",
  "Other",
] as const;

export const refundAmountOptions = [
  "Full refund, ₦90,000",
  "Partial refund, ₦45,000",
  "Custom amount",
] as const;

export const refundReasons = [
  "Care wasn't delivered as agreed",
  "Caregiver cancelled mid-booking",
  "Careseeker cancelled with valid reason",
  "Quality issue reported",
  "Other",
] as const;

export const bookingListStatusStyles: Record<
  AdminBookingListStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  awaiting_completion: {
    label: "Awaiting Completion",
    className: "bg-orange-50 text-orange-700 ring-orange-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
  },
  disputed: {
    label: "Disputed",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
};

export const paymentStatusStyles: Record<
  AdminPaymentStatus,
  { label: string; className: string; dot: string }
> = {
  held: {
    label: "Held",
    className: "text-sky-700",
    dot: "bg-sky-500",
  },
  released: {
    label: "Released",
    className: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  not_paid: {
    label: "Not paid",
    className: "text-slate-500",
    dot: "bg-slate-400",
  },
  refunded: {
    label: "Refunded",
    className: "text-danger",
    dot: "bg-danger",
  },
  awaiting_hold: {
    label: "Held",
    className: "text-amber-700",
    dot: "bg-amber-500",
  },
};

export const adminBookingList: AdminBookingListItem[] = [
  {
    id: "cv-2041",
    code: "#CV-2041",
    serviceLabel: "Live-in",
    dateRange: "15 Oct to 14 Nov",
    careseekerName: "Grace Bills",
    careseekerInitials: "GB",
    caregiverName: "Emeka Okonkwo",
    caregiverInitials: "EO",
    paymentStatus: "held",
    status: "in_progress",
  },
  {
    id: "cv-2034",
    code: "#CV-2034",
    serviceLabel: "Overnight",
    dateRange: "12 to 18 Oct",
    careseekerName: "Kemi Ojo",
    careseekerInitials: "KO",
    caregiverName: "Blessing Eze",
    caregiverInitials: "BE",
    paymentStatus: "awaiting_hold",
    status: "awaiting_completion",
  },
  {
    id: "cv-2028",
    code: "#CV-2028",
    serviceLabel: "Full day",
    dateRange: "1 to 8 Oct",
    careseekerName: "Chidi Okafor",
    careseekerInitials: "CO",
    caregiverName: "Amaka Eze",
    caregiverInitials: "AE",
    paymentStatus: "released",
    status: "completed",
  },
  {
    id: "cv-2021",
    code: "#CV-2021",
    serviceLabel: "Part-time",
    dateRange: "28 Sep to 2 Oct",
    careseekerName: "Amina Bello",
    careseekerInitials: "AB",
    caregiverName: "Ibrahim Musa",
    caregiverInitials: "IM",
    paymentStatus: "held",
    status: "pending",
  },
  {
    id: "cv-2015",
    code: "#CV-2015",
    serviceLabel: "Live-in",
    dateRange: "20 to 27 Sep",
    careseekerName: "Ngozi Uche",
    careseekerInitials: "NU",
    caregiverName: "Halima Yusuf",
    caregiverInitials: "HY",
    paymentStatus: "released",
    status: "completed",
  },
  {
    id: "cv-2008",
    code: "#CV-2008",
    serviceLabel: "Transport",
    dateRange: "18 Sep",
    careseekerName: "Tunde Bakare",
    careseekerInitials: "TB",
    caregiverName: "Chinedu Obi",
    caregiverInitials: "CO",
    paymentStatus: "not_paid",
    status: "cancelled",
  },
  {
    id: "cv-2001",
    code: "#CV-2001",
    serviceLabel: "Overnight",
    dateRange: "10 to 14 Sep",
    careseekerName: "Fatima Yusuf",
    careseekerInitials: "FY",
    caregiverName: "Blessing Ugo",
    caregiverInitials: "BU",
    paymentStatus: "held",
    status: "disputed",
  },
  {
    id: "cv-1994",
    code: "#CV-1994",
    serviceLabel: "Live-in",
    dateRange: "1 to 30 Sep",
    careseekerName: "David Okorie",
    careseekerInitials: "DO",
    caregiverName: "Grace Okafor",
    caregiverInitials: "GO",
    paymentStatus: "held",
    status: "confirmed",
  },
  {
    id: "cv-1988",
    code: "#CV-1988",
    serviceLabel: "Full day",
    dateRange: "5 to 9 Sep",
    careseekerName: "Kemi Lawal",
    careseekerInitials: "KL",
    caregiverName: "Emeka Okonkwo",
    caregiverInitials: "EO",
    paymentStatus: "released",
    status: "completed",
  },
  {
    id: "cv-1980",
    code: "#CV-1980",
    serviceLabel: "Part-time",
    dateRange: "1 to 4 Sep",
    careseekerName: "Blessing Ugo",
    careseekerInitials: "BU",
    caregiverName: "Amina Bello",
    caregiverInitials: "AB",
    paymentStatus: "held",
    status: "in_progress",
  },
];

const cv2034Awaiting: AdminBookingDetail = {
  id: "cv-2034",
  code: "#CV-2034",
  title: "Booking #CV-2034",
  subtitle: "Overnight care for Moses Ojo, booked by Kemi Ojo",
  headerStatusLabel: "Awaiting Kemi's confirmation, 4 days",
  headerStatusTone: "warning",
  lifecycle: "awaiting_confirmation",
  steps: [
    {
      id: "s1",
      label: "Request received",
      detail: "Thu 8 Oct, 10:15 AM",
      state: "done",
    },
    {
      id: "s2",
      label: "Blessing accepted",
      detail: "Thu 8 Oct, 1:40 PM",
      state: "done",
    },
    {
      id: "s3",
      label: "Price agreed",
      detail: "₦90,000 for 6 nights, Fri 9 Oct",
      state: "done",
    },
    {
      id: "s4",
      label: "Kemi paid",
      detail: "Fri 9 Oct, ₦90,000 held",
      state: "done",
    },
    {
      id: "s5",
      label: "Care started",
      detail: "Mon 12 Oct, Checked in 7:55 PM",
      state: "done",
    },
    {
      id: "s6",
      label: "Care ended",
      detail: "Sun 18 Oct, Marked done 7:10 AM",
      state: "done",
    },
    {
      id: "s7",
      label: "Kemi confirms",
      detail: "Due Wed 21 Oct",
      state: "current",
      warning: "1 day overdue, no dispute",
    },
  ],
  careseeker: {
    name: "Kemi Ojo",
    initials: "KO",
    relation: "Daughter",
    phone: "+234 803 111 2244",
  },
  caregiver: {
    name: "Blessing Eze",
    initials: "BE",
    detail: "Clinical care, verified",
    phone: "+234 809 555 0188",
  },
  lovedOne: {
    name: "Moses Ojo",
    detail: "Father, 78",
    profileHref: "/admin/careseekers/kemi-ojo",
  },
  careNeeded: "Clinical care, overnight support after hip surgery.",
  arrangement: "Overnight, 7:00 PM to 7:00 AM, 12 to 18 Oct.",
  homeAddress: "8 Adeniran Ogunsanya Street, Surulere, Lagos.",
  checkInOut: "6 of 6 nights checked in at the home address.",
  payment: {
    badge: "Held",
    badgeTone: "held",
    agreedPriceLabel: "₦90,000",
    commissionLabel: "₦9,000",
    caregiverPayoutLabel: "₦81,000",
    paidByLabel: "Card **** 4410, 9 Oct",
  },
  timeline: [
    {
      id: "t1",
      title: "Confirmation window ended",
      detail:
        "Kemi didn't confirm or raise an issue within 3 days.",
      timeLabel: "Wed 21 Oct, 7:10 AM",
      tone: "warning",
    },
    {
      id: "t2",
      title: "Reminder sent to Kemi",
      detail: "Email and in-app reminder.",
      timeLabel: "Mon 19 Oct, 9:00 AM",
      tone: "muted",
    },
    {
      id: "t3",
      title: "Blessing marked care as done",
      detail: "Checked out at 7:02 AM on night 6.",
      timeLabel: "Sun 18 Oct, 7:10 AM",
      tone: "success",
    },
    {
      id: "t4",
      title: "Blessing checked in",
      detail: "At 8 Adeniran Ogunsanya Street.",
      timeLabel: "Mon 12 Oct, 7:55 PM",
      tone: "success",
    },
    {
      id: "t5",
      title: "Kemi paid ₦90,000",
      detail: "Card ending 4410. CareVYA is holding the money.",
      timeLabel: "Fri 9 Oct, 3:22 PM",
      tone: "info",
    },
  ],
  refundSummary: {
    refundToLabel: "₦90,000",
    caregiverGetsLabel: "₦0",
    commissionLabel: "₦0",
    totalHeldLabel: "₦90,000",
  },
  completeSummary: {
    releaseToLabel: "₦81,000",
    commissionLabel: "₦9,000",
    totalHeldLabel: "₦90,000",
  },
};

export function getAdminBookingDetail(
  id: string,
): AdminBookingDetail | undefined {
  const normalized = id.replace(/^#/, "").toLowerCase();
  if (normalized === "cv-2034") return structuredClone(cv2034Awaiting);

  const listItem = adminBookingList.find(
    (item) => item.id === normalized || item.code.toLowerCase() === `#${normalized}`,
  );
  if (!listItem) return undefined;

  const detail = structuredClone(cv2034Awaiting);
  return {
    ...detail,
    id: listItem.id,
    code: listItem.code,
    title: `Booking ${listItem.code}`,
    subtitle: `${listItem.serviceLabel} care, booked by ${listItem.careseekerName}`,
    careseeker: {
      ...detail.careseeker,
      name: listItem.careseekerName,
      initials: listItem.careseekerInitials,
    },
    caregiver: {
      ...detail.caregiver,
      name: listItem.caregiverName,
      initials: listItem.caregiverInitials,
    },
  };
}

export function toRefundedBooking(
  detail: AdminBookingDetail,
): AdminBookingDetail {
  return {
    ...detail,
    lifecycle: "refunded",
    headerStatusLabel: "Refund on its way to Kemi, 5 to 10 working days.",
    headerStatusTone: "warning",
    payment: {
      ...detail.payment,
      badge: "Refunded",
      badgeTone: "refunded",
      commissionLabel: "₦0",
      caregiverPayoutLabel: "₦0",
      refundedLabel: "₦90,000, 26 Nov",
    },
    steps: detail.steps.map((step) =>
      step.id === "s7"
        ? {
            id: "s7",
            label: "Refunded",
            detail: "Thu 26 Nov, ₦90,000 back to Kemi",
            state: "current",
          }
        : { ...step, state: "done" as const, warning: undefined },
    ),
    timeline: [
      {
        id: "refund",
        title: "Refund issued",
        detail:
          "By Adaeze Okafor. Care wasn't delivered as agreed. Blessing won't be paid.",
        timeLabel: "Thu 26 Nov, 12:05 AM",
        tone: "danger",
      },
      ...detail.timeline,
    ],
    refundedByNote:
      "Refunded by Adaeze Okafor on 26 Nov. Blessing won't be paid for this booking, and the money is on its way back to Kemi's card.",
  };
}

export function toCompletedBooking(
  detail: AdminBookingDetail,
): AdminBookingDetail {
  return {
    ...detail,
    lifecycle: "completed",
    headerStatusLabel: "Completed — payment released to Blessing",
    headerStatusTone: "success",
    payment: {
      ...detail.payment,
      badge: "Released",
      badgeTone: "released",
    },
    steps: detail.steps.map((step) =>
      step.id === "s7"
        ? {
            id: "s7",
            label: "Completed by admin",
            detail: "Payment released to Blessing",
            state: "current",
          }
        : { ...step, state: "done" as const, warning: undefined },
    ),
    timeline: [
      {
        id: "completed",
        title: "Marked completed by admin",
        detail: "Payment released to Blessing Eze.",
        timeLabel: "Just now",
        tone: "success",
      },
      ...detail.timeline,
    ],
  };
}
