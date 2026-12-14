export type ReportStatus = "open" | "investigating" | "resolved";

export type AdminReportListItem = {
  id: string;
  code: string;
  title: string;
  raisedByName: string;
  raisedByInitials: string;
  raisedByRole: "Careseeker" | "Caregiver";
  aboutName: string;
  aboutInitials: string;
  bookingCode: string;
  bookingId: string;
  openedLabel: string;
  status: ReportStatus;
};

export type AdminReportNote = {
  id: string;
  authorName: string;
  authorInitials: string;
  authorRole?: string;
  timeLabel: string;
  body: string;
};

export type AdminReportDetail = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  status: ReportStatus;
  alert: string;
  reporter: {
    name: string;
    firstName: string;
    initials: string;
    role: "Careseeker" | "Caregiver";
  };
  subject: {
    id?: string;
    name: string;
    firstName: string;
    initials: string;
    role: "Careseeker" | "Caregiver";
    detail: string;
  };
  reportedAtLabel: string;
  whatHappened: string;
  bookingSummary: string;
  description: string;
  attachment: {
    name: string;
    sizeLabel: string;
  };
  response: {
    name: string;
    firstName: string;
    timeLabel: string;
    body: string;
  };
  evidence: Array<{ label: string; value: string }>;
  notes: AdminReportNote[];
  booking: {
    id: string;
    code: string;
    paymentStatus: "Held" | "Released" | "Refunded";
    arrangement: string;
    dateRange: string;
    agreedPriceLabel: string;
    commissionLabel: string;
    paidByLabel: string;
    heldTotalLabel: string;
  };
  resolveDefaults: {
    partialRefundLabel: string;
    fullRefundLabel: string;
    caregiverReleaseLabel: string;
    partialBreakdown: {
      refundToLabel: string;
      refundCode: string;
      refundAmount: string;
      releaseToLabel: string;
      releaseAmount: string;
      commissionLabel: string;
    };
  };
};

export const reportPeriodFilters = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
] as const;

export const reportStatusStyles: Record<
  ReportStatus,
  { label: string; className: string; dot: string }
> = {
  open: {
    label: "Open",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  investigating: {
    label: "Investigating",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
};

export const resolveOutcomes = [
  {
    id: "partial",
    label: "Partial refund to careseeker",
    description: "Refund part of the price, release the rest to the caregiver.",
  },
  {
    id: "full",
    label: "Full refund to careseeker",
    description: "Refund ₦30,000. The caregiver gets nothing for this booking.",
  },
  {
    id: "release",
    label: "Release payment to caregiver",
    description: "No refund. Release ₦27,000 to the caregiver.",
  },
] as const;

export const caregiverActionsOnResolve = [
  "Send a formal warning.",
  "No action on caregiver",
  "Suspend caregiver",
  "Deactivate account",
] as const;

export const reportSuspendReasons = [
  "Open report under review",
  "Safety concern",
  "Didn't show up",
  "Other",
] as const;

export const reportSuspendUntilOptions = [
  "The report is resolved",
  "7 days",
  "30 days",
  "Until admin lifts it",
] as const;

export const adminReportList: AdminReportListItem[] = [
  {
    id: "r-124",
    code: "R-124",
    title: "Caregiver left shift early",
    raisedByName: "Tobi Adeleke",
    raisedByInitials: "TA",
    raisedByRole: "Careseeker",
    aboutName: "Tolu Adeyemi",
    aboutInitials: "TA",
    bookingCode: "#CV-2087",
    bookingId: "cv-2087",
    openedLabel: "Today, 9:12 AM",
    status: "investigating",
  },
  {
    id: "r-123",
    code: "R-123",
    title: "Payment or price issue",
    raisedByName: "Blessing Eze",
    raisedByInitials: "BE",
    raisedByRole: "Caregiver",
    aboutName: "Kemi Ojo",
    aboutInitials: "KO",
    bookingCode: "#CV-2034",
    bookingId: "cv-2034",
    openedLabel: "Yesterday",
    status: "open",
  },
  {
    id: "r-122",
    code: "R-122",
    title: "Caregiver was late",
    raisedByName: "Tunde Bakare",
    raisedByInitials: "TB",
    raisedByRole: "Careseeker",
    aboutName: "Ngozi Uche",
    aboutInitials: "NU",
    bookingCode: "#CV-2058",
    bookingId: "cv-2058",
    openedLabel: "Today, 10:30 AM",
    status: "open",
  },
  {
    id: "r-121",
    code: "R-121",
    title: "Rude or unsafe behaviour",
    raisedByName: "Chinedu Obi",
    raisedByInitials: "CO",
    raisedByRole: "Caregiver",
    aboutName: "Samuel Ade",
    aboutInitials: "SA",
    bookingCode: "#CV-2060",
    bookingId: "cv-2060",
    openedLabel: "19 Oct",
    status: "open",
  },
  {
    id: "r-120",
    code: "R-120",
    title: "Care quality concern",
    raisedByName: "Grace Bills",
    raisedByInitials: "GB",
    raisedByRole: "Careseeker",
    aboutName: "Halima Yusuf",
    aboutInitials: "HY",
    bookingCode: "#CV-2051",
    bookingId: "cv-2051",
    openedLabel: "18 Oct",
    status: "open",
  },
  {
    id: "r-118",
    code: "R-118",
    title: "Missed medication reminder",
    raisedByName: "Kemi Ojo",
    raisedByInitials: "KO",
    raisedByRole: "Careseeker",
    aboutName: "Emeka Okonkwo",
    aboutInitials: "EO",
    bookingCode: "#CV-2044",
    bookingId: "cv-2044",
    openedLabel: "17 Oct",
    status: "investigating",
  },
  {
    id: "r-119",
    code: "R-119",
    title: "Caregiver didn't show up",
    raisedByName: "Samuel Ade",
    raisedByInitials: "SA",
    raisedByRole: "Careseeker",
    aboutName: "Amina Bello",
    aboutInitials: "AB",
    bookingCode: "#CV-2049",
    bookingId: "cv-2049",
    openedLabel: "16 Oct",
    status: "resolved",
  },
];

export const adminReportDetails: Record<string, AdminReportDetail> = {
  "r-124": {
    id: "r-124",
    code: "R-124",
    title: "Report R-124",
    subtitle: "Caregiver left an overnight shift early.",
    status: "investigating",
    alert:
      "Tobi says the caregiver left his father alone at 2:15 AM. Call both people before deciding. Payment for #CV-2087 is held until this is resolved.",
    reporter: {
      name: "Tobi Adeleke",
      firstName: "Tobi",
      initials: "TA",
      role: "Careseeker",
    },
    subject: {
      name: "Tolu Adeyemi",
      firstName: "Tolu",
      initials: "TA",
      role: "Caregiver",
      detail: "clinical care",
    },
    reportedAtLabel: "Today, 9:12 AM",
    whatHappened: "Caregiver left the shift early.",
    bookingSummary: "#CV-2087, overnight care for Bisi Adeleke (father, 81).",
    description:
      "My dad called me at 6 AM saying nobody was in the house. He said the caregiver left around 2 AM. I rushed over and found him alone. This was supposed to be overnight care until 7 AM.",
    attachment: {
      name: "Call-log-screenshot.jpg",
      sizeLabel: "640 KB",
    },
    response: {
      name: "Tolu Adeyemi",
      firstName: "Tolu",
      timeLabel: "Today, 10:40 AM",
      body: "My child had a fever and my neighbour called me around 2 AM. I tried calling Tobi twice before I left. I checked that Bisi was asleep and left notes on the table. I know I should have waited for someone to arrive. I'm sorry.",
    },
    evidence: [
      { label: "Check in", value: "Tue 20 Oct, 8:02 PM" },
      {
        label: "Check out",
        value: "Wed 21 Oct, 2:15 AM (shift was until 7:00 AM)",
      },
      {
        label: "Calls",
        value: "2 missed calls from Tolu to Tobi at 2:04 AM and 2:09 AM.",
      },
      {
        label: "Past reports",
        value: "None for Tolu. 4 completed bookings, 5.0 rating.",
      },
    ],
    notes: [
      {
        id: "n1",
        authorName: "Adaeze Okafor",
        authorInitials: "AO",
        timeLabel: "Today, 9:45 AM",
        body: "Called Tobi at 9:40 AM. He confirmed his dad was alone from about 2 AM. Wants a partial refund for the unfinished hours.",
      },
      {
        id: "n2",
        authorName: "Ifeoma N.",
        authorInitials: "IN",
        authorRole: "Support",
        timeLabel: "Today, 10:35 AM",
        body: "Called Tolu at 10:30 AM. She admits leaving early for a family emergency and says she tried Tobi twice. Agrees a warning is fair.",
      },
    ],
    booking: {
      id: "cv-2087",
      code: "#CV-2087",
      paymentStatus: "Held",
      arrangement: "Overnight care",
      dateRange: "20 to 21 Oct",
      agreedPriceLabel: "₦30,000",
      commissionLabel: "₦3,000",
      paidByLabel: "Card **** 8812",
      heldTotalLabel: "₦30,000",
    },
    resolveDefaults: {
      partialRefundLabel: "₦15,000",
      fullRefundLabel: "₦30,000",
      caregiverReleaseLabel: "₦27,000",
      partialBreakdown: {
        refundToLabel: "Tobi",
        refundCode: "RF-021",
        refundAmount: "₦15,000",
        releaseToLabel: "Tolu",
        releaseAmount: "₦13,500",
        commissionLabel: "₦1,500",
      },
    },
  },
};

export function getAdminReportDetail(id: string) {
  const key = id.toLowerCase();
  if (adminReportDetails[key]) return adminReportDetails[key];
  const listItem = adminReportList.find(
    (item) => item.id === key || item.code.toLowerCase() === key,
  );
  if (!listItem) return null;

  return {
    id: listItem.id,
    code: listItem.code,
    title: `Report ${listItem.code}`,
    subtitle: listItem.title,
    status: listItem.status,
    alert: `Payment for ${listItem.bookingCode} may be affected until this report is resolved.`,
    reporter: {
      name: listItem.raisedByName,
      firstName: listItem.raisedByName.split(" ")[0] ?? listItem.raisedByName,
      initials: listItem.raisedByInitials,
      role: listItem.raisedByRole,
    },
    subject: {
      name: listItem.aboutName,
      firstName: listItem.aboutName.split(" ")[0] ?? listItem.aboutName,
      initials: listItem.aboutInitials,
      role:
        listItem.raisedByRole === "Careseeker" ? "Caregiver" : "Careseeker",
      detail: "linked account",
    },
    reportedAtLabel: listItem.openedLabel,
    whatHappened: listItem.title,
    bookingSummary: `${listItem.bookingCode}.`,
    description: "Details for this report will appear here once loaded.",
    attachment: {
      name: "Evidence.jpg",
      sizeLabel: "120 KB",
    },
    response: {
      name: listItem.aboutName,
      firstName: listItem.aboutName.split(" ")[0] ?? listItem.aboutName,
      timeLabel: "Pending",
      body: "No response yet.",
    },
    evidence: [
      { label: "Check in", value: "—" },
      { label: "Check out", value: "—" },
      { label: "Calls", value: "—" },
      { label: "Past reports", value: "—" },
    ],
    notes: [],
    booking: {
      id: listItem.bookingId,
      code: listItem.bookingCode,
      paymentStatus: "Held",
      arrangement: "Care booking",
      dateRange: "—",
      agreedPriceLabel: "—",
      commissionLabel: "—",
      paidByLabel: "—",
      heldTotalLabel: "—",
    },
    resolveDefaults: {
      partialRefundLabel: "₦15,000",
      fullRefundLabel: "Full amount",
      caregiverReleaseLabel: "Caregiver share",
      partialBreakdown: {
        refundToLabel: listItem.raisedByName.split(" ")[0] ?? "Careseeker",
        refundCode: "RF-000",
        refundAmount: "₦15,000",
        releaseToLabel: listItem.aboutName.split(" ")[0] ?? "Caregiver",
        releaseAmount: "₦13,500",
        commissionLabel: "₦1,500",
      },
    },
  } satisfies AdminReportDetail;
}
