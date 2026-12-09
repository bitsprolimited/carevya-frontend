export type TransactionPeriod = "this_month" | "last_month" | "this_year";

export type PaymentStatus = "held" | "released" | "disputed" | "failed";

export type WithdrawalStatus = "in_review" | "name_mismatch" | "paid" | "held";

export type RefundStatus = "waiting_approval" | "refunded" | "declined";

export type AdminPaymentRow = {
  id: string;
  code: string;
  bookingCode: string;
  paidByName: string;
  paidByInitials: string;
  caregiverName: string;
  caregiverInitials: string;
  amountLabel: string;
  commissionLabel: string;
  method: string;
  status: PaymentStatus;
  dateLabel: string;
};

export type AdminWithdrawalRow = {
  id: string;
  code: string;
  caregiverName: string;
  caregiverInitials: string;
  amountLabel: string;
  bankLabel: string;
  requestedLabel: string;
  status: WithdrawalStatus;
  bankAccountName?: string;
  verifiedIdName?: string;
  warning?: string;
};

export type AdminRefundRow = {
  id: string;
  code: string;
  bookingCode: string;
  careseekerName: string;
  careseekerInitials: string;
  caregiverName?: string;
  amountLabel: string;
  reason: string;
  reportCode?: string;
  status: RefundStatus;
  bookingTotalLabel?: string;
  caregiverGetsLabel?: string;
  commissionLabel?: string;
};

export const transactionPeriodFilters = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
] as const;

export const paymentStatusFilters = [
  { value: "all", label: "All statuses" },
  { value: "held", label: "Held" },
  { value: "released", label: "Released" },
  { value: "disputed", label: "Disputed" },
  { value: "failed", label: "Failed" },
] as const;

export const withdrawalStatusFilters = [
  { value: "all", label: "All statuses" },
  { value: "in_review", label: "In review" },
  { value: "name_mismatch", label: "Name mismatch" },
  { value: "paid", label: "Paid" },
  { value: "held", label: "Held" },
] as const;

export const refundStatusFilters = [
  { value: "all", label: "All statuses" },
  { value: "waiting_approval", label: "Waiting approval" },
  { value: "refunded", label: "Refunded" },
  { value: "declined", label: "Declined" },
] as const;

export const withdrawalHoldReasons = [
  "Account name doesn't match verified ID.",
  "Need more documents",
  "Suspicious activity",
  "Other",
] as const;

export const refundAmountOptions = [
  "Partial refund, ₦15,000",
  "Full refund",
  "Custom amount",
] as const;

export const transactionSummaryCards = [
  {
    id: "held",
    label: "Held until care is confirmed",
    value: "₦1,690,000",
    note: "14 bookings, released on confirmation",
    tone: "amber" as const,
  },
  {
    id: "released",
    label: "Released to caregivers",
    value: "₦3,168,900",
    note: "90% of completed bookings",
    tone: "emerald" as const,
  },
  {
    id: "commission",
    label: "Commission earned (10%)",
    value: "₦352,100",
    note: "From 22 completed bookings",
    tone: "blue" as const,
  },
  {
    id: "refunded",
    label: "Refunded",
    value: "₦60,000",
    note: "2 refunds, 1 waiting approval",
    tone: "orange" as const,
  },
];

export const paymentStatusStyles: Record<
  PaymentStatus,
  { label: string; className: string; dot: string }
> = {
  held: {
    label: "Held",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  released: {
    label: "Released",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  disputed: {
    label: "Disputed",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-danger",
  },
  failed: {
    label: "Failed",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
};

export const withdrawalStatusStyles: Record<
  WithdrawalStatus,
  { label: string; className: string; dot: string }
> = {
  in_review: {
    label: "In review",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  name_mismatch: {
    label: "Name mismatch",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-danger",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  held: {
    label: "Held",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
};

export const refundStatusStyles: Record<
  RefundStatus,
  { label: string; className: string; dot: string }
> = {
  waiting_approval: {
    label: "Waiting approval",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  refunded: {
    label: "Refunded",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  declined: {
    label: "Declined",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-danger",
  },
};

export const adminPayments: AdminPaymentRow[] = [
  {
    id: "pay-5521",
    code: "PAY-5521",
    bookingCode: "#CV-2041",
    paidByName: "Grace Bills",
    paidByInitials: "GB",
    caregiverName: "Emeka Okonkwo",
    caregiverInitials: "EO",
    amountLabel: "₦185,000",
    commissionLabel: "₦18,500",
    method: "Card",
    status: "held",
    dateLabel: "12 Oct",
  },
  {
    id: "pay-5518",
    code: "PAY-5518",
    bookingCode: "#CV-2038",
    paidByName: "Kemi Ojo",
    paidByInitials: "KO",
    caregiverName: "Blessing Eze",
    caregiverInitials: "BE",
    amountLabel: "₦90,000",
    commissionLabel: "₦9,000",
    method: "Card",
    status: "released",
    dateLabel: "9 Oct",
  },
  {
    id: "pay-5512",
    code: "PAY-5512",
    bookingCode: "#CV-2031",
    paidByName: "Chidi Okafor",
    paidByInitials: "CO",
    caregiverName: "Amaka Eze",
    caregiverInitials: "AE",
    amountLabel: "₦140,000",
    commissionLabel: "₦14,000",
    method: "Bank transfer",
    status: "disputed",
    dateLabel: "7 Oct",
  },
  {
    id: "pay-5504",
    code: "PAY-5504",
    bookingCode: "#CV-2024",
    paidByName: "Tunde Bakare",
    paidByInitials: "TB",
    caregiverName: "Halima Yusuf",
    caregiverInitials: "HY",
    amountLabel: "₦45,000",
    commissionLabel: "—",
    method: "Card",
    status: "failed",
    dateLabel: "4 Oct",
  },
  {
    id: "pay-5499",
    code: "PAY-5499",
    bookingCode: "#CV-2019",
    paidByName: "Ngozi Uche",
    paidByInitials: "NU",
    caregiverName: "Ibrahim Musa",
    caregiverInitials: "IM",
    amountLabel: "₦75,000",
    commissionLabel: "₦7,500",
    method: "Card",
    status: "released",
    dateLabel: "2 Oct",
  },
];

export const adminWithdrawals: AdminWithdrawalRow[] = [
  {
    id: "wd-0417",
    code: "WD-0417",
    caregiverName: "Emeka Okonkwo",
    caregiverInitials: "EO",
    amountLabel: "₦75,600",
    bankLabel: "GTBank **** 4821",
    requestedLabel: "22 Oct, 8:14 AM",
    status: "in_review",
  },
  {
    id: "wd-0415",
    code: "WD-0415",
    caregiverName: "Amina Bello",
    caregiverInitials: "AB",
    amountLabel: "₦120,000",
    bankLabel: "UBA **** 7734",
    requestedLabel: "21 Oct, 2:05 PM",
    status: "name_mismatch",
    bankAccountName: "AISHA B. MUSA",
    verifiedIdName: "Amina Bello",
    warning:
      "The bank account name doesn't match Amina's verified ID. Check it before you pay.",
  },
  {
    id: "wd-0412",
    code: "WD-0412",
    caregiverName: "Blessing Eze",
    caregiverInitials: "BE",
    amountLabel: "₦81,000",
    bankLabel: "Access **** 1190",
    requestedLabel: "20 Oct, 11:40 AM",
    status: "paid",
  },
  {
    id: "wd-0408",
    code: "WD-0408",
    caregiverName: "Halima Yusuf",
    caregiverInitials: "HY",
    amountLabel: "₦54,000",
    bankLabel: "Zenith **** 2201",
    requestedLabel: "18 Oct, 4:22 PM",
    status: "paid",
  },
  {
    id: "wd-0405",
    code: "WD-0405",
    caregiverName: "Ibrahim Musa",
    caregiverInitials: "IM",
    amountLabel: "₦36,900",
    bankLabel: "GTBank **** 3308",
    requestedLabel: "17 Oct, 9:05 AM",
    status: "in_review",
  },
  {
    id: "wd-0401",
    code: "WD-0401",
    caregiverName: "Amaka Eze",
    caregiverInitials: "AE",
    amountLabel: "₦42,300",
    bankLabel: "UBA **** 5512",
    requestedLabel: "15 Oct, 1:18 PM",
    status: "paid",
  },
];

export const adminRefunds: AdminRefundRow[] = [
  {
    id: "rf-021",
    code: "RF-021",
    bookingCode: "#CV-2087",
    careseekerName: "Tobi Adeleke",
    careseekerInitials: "TA",
    caregiverName: "Tolu Adeyemi",
    amountLabel: "₦15,000",
    reason: "Caregiver left overnight shift early (R-124)",
    reportCode: "R-124",
    status: "waiting_approval",
    bookingTotalLabel: "₦30,000",
    caregiverGetsLabel: "₦13,500",
    commissionLabel: "₦1,500",
  },
  {
    id: "rf-019",
    code: "RF-019",
    bookingCode: "#CV-2049",
    careseekerName: "Samuel Ade",
    careseekerInitials: "SA",
    amountLabel: "₦16,000",
    reason: "Caregiver didn't show up (R-119)",
    reportCode: "R-119",
    status: "refunded",
  },
  {
    id: "rf-018",
    code: "RF-018",
    bookingCode: "#CV-2023",
    careseekerName: "Grace Bills",
    careseekerInitials: "GB",
    amountLabel: "₦44,000",
    reason: "Booking cancelled before care started",
    status: "refunded",
  },
  {
    id: "rf-016",
    code: "RF-016",
    bookingCode: "#CV-1991",
    careseekerName: "Tunde Bakare",
    careseekerInitials: "TB",
    amountLabel: "₦20,000",
    reason: "Asked for refund after care was confirmed",
    status: "declined",
  },
];

export function getWithdrawalById(id: string) {
  return adminWithdrawals.find((item) => item.id === id);
}

export function getRefundById(id: string) {
  return adminRefunds.find((item) => item.id === id);
}
