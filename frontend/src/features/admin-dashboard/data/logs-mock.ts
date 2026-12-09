export type AdminLogStatus = "open" | "resolved";

export type AdminLogNote = {
  id: string;
  authorName: string;
  authorInitials: string;
  authorRole: string;
  timeLabel: string;
  body: string;
};

export type AdminLogListItem = {
  id: string;
  whenLabel: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string;
  status: AdminLogStatus;
};

export type AdminLogDetail = {
  id: string;
  action: string;
  loggedAtLabel: string;
  loggedBy: string;
  status: AdminLogStatus;
  alert: string;
  actor: string;
  entityType: string;
  entityId: string;
  reason: string;
  description: string;
  attachment: { name: string; sizeLabel: string };
  errorMessage: string;
  environmentLabel: string;
  endpoint: string;
  requestId: string;
  environment: string;
  occurrences: string;
  notes: AdminLogNote[];
  booking: {
    id: string;
    code: string;
    paymentBadge: "Unpaid" | "Paid";
    careseekerName: string;
    amountLabel: string;
    paymentStatus: string;
    paidByLabel: string;
  };
  people: Array<{
    id: string;
    name: string;
    initials: string;
    detail: string;
  }>;
  resolution?: {
    resolvedBy: string;
    resolvedAtLabel: string;
    rootCause: string;
    summary: string;
  };
  resolveSummary: {
    webhookReplay: string;
    bookingOutcome: string;
    userNotified: string;
  };
};

export const logPeriodFilters = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
] as const;

export const logStatusStyles: Record<
  AdminLogStatus,
  { label: string; className: string; dot: string }
> = {
  open: {
    label: "Open",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
};

export const logRootCauses = [
  {
    id: "third_party",
    label: "Third-party outage",
    description: "Paystack, the SMS gateway or another provider was down.",
  },
  {
    id: "bug",
    label: "Bug in our code",
    description: "A fix was deployed to production.",
  },
  {
    id: "data",
    label: "Bad or missing data",
    description: "A record was corrected by hand.",
  },
] as const;

export const logFixVersions = [
  "API v2.4.2",
  "API v2.4.1",
  "API v2.4.0",
  "No code change",
] as const;

export const adminLogList: AdminLogListItem[] = [
  {
    id: "payment-webhook-failed",
    whenLabel: "Dec 5, 2026, 9:03 AM",
    actor: "system",
    action: "payment.webhook_failed",
    entityType: "booking",
    entityId: "7c2e9a41-5d3b-4f8e-9a61-2b8f0d4c7e13",
    reason: "paystack_timeout",
    status: "open",
  },
  {
    id: "payout-transfer-failed",
    whenLabel: "Dec 4, 2026, 4:22 PM",
    actor: "api",
    action: "payout.transfer_failed",
    entityType: "caregiver",
    entityId: "a91f3c20-8b11-4d55-9e02-1c7d8a44b210",
    reason: "balance_too_low",
    status: "open",
  },
  {
    id: "otp-sms-not-delivered",
    whenLabel: "Dec 4, 2026, 11:08 AM",
    actor: "system",
    action: "otp.sms_not_delivered",
    entityType: "careseeker",
    entityId: "f0e1d2c3-b4a5-6978-9012-3456789abcde",
    reason: "sms_gateway_502",
    status: "open",
  },
  {
    id: "booking-checkout-missing",
    whenLabel: "Dec 3, 2026, 6:45 PM",
    actor: "adaeze.okafor",
    action: "booking.checkout_missing",
    entityType: "booking",
    entityId: "3b9c1d77-2e4f-48a1-bc90-55aa11223344",
    reason: "no_location",
    status: "open",
  },
  {
    id: "verification-upload-failed",
    whenLabel: "Dec 3, 2026, 2:18 PM",
    actor: "api",
    action: "verification.upload_failed",
    entityType: "caregiver",
    entityId: "88aa7766-5544-3322-1100-ffeeddccbbaa",
    reason: "file_too_large",
    status: "open",
  },
  {
    id: "email-delivery-failed",
    whenLabel: "Dec 2, 2026, 9:40 AM",
    actor: "system",
    action: "email.delivery_failed",
    entityType: "careseeker",
    entityId: "11223344-5566-7788-99aa-bbccddeeff00",
    reason: "mailbox_full",
    status: "resolved",
  },
];

export const adminLogDetails: Record<string, AdminLogDetail> = {
  "payment-webhook-failed": {
    id: "payment-webhook-failed",
    action: "payment.webhook_failed",
    loggedAtLabel: "Dec 5, 2026, 9:03 AM",
    loggedBy: "system",
    status: "open",
    alert:
      "Kemi Ojo was charged ₦30,000, but Paystack did not confirm the payment in time, so booking #CV-2091 still shows as unpaid.",
    actor: "system",
    entityType: "booking",
    entityId: "7c2e9a41-5d3b-4f8e-9a61-2b8f0d4c7e13",
    reason: "paystack_timeout",
    description:
      "Paystack sent the charge.success webhook 3 times. Each call timed out after 30 seconds before our server replied, so the booking was never marked as paid.",
    attachment: {
      name: "request-payload.json",
      sizeLabel: "2 KB",
    },
    errorMessage: `POST /webhooks/paystack 504 Gateway Timeout
request_id: req_8f21c4d9
error: upstream request timed out after 30000 ms
retries: 3 of 3 failed`,
    environmentLabel: "Production",
    endpoint: "POST /webhooks/paystack",
    requestId: "req_8f21c4d9",
    environment: "Production, API v2.4.1",
    occurrences: "3 times since 9:03 AM, last at 9:05 AM",
    notes: [
      {
        id: "note-1",
        authorName: "Kunle Afolabi",
        authorInitials: "KA",
        authorRole: "Developer",
        timeLabel: "Today, 9:35 AM",
        body: "Paystack status page shows a partial outage from 8:55 to 9:20 AM. Replaying the webhook to confirm the payment.",
      },
      {
        id: "note-2",
        authorName: "Adaeze Okafor",
        authorInitials: "AO",
        authorRole: "Admin",
        timeLabel: "Today, 9:50 AM",
        body: "Kemi called support. I told her the payment is safe and the booking will update shortly.",
      },
    ],
    booking: {
      id: "cv-2091",
      code: "#CV-2091",
      paymentBadge: "Unpaid",
      careseekerName: "Kemi Ojo",
      amountLabel: "₦30,000",
      paymentStatus: "Charged, not confirmed",
      paidByLabel: "Card **** 4421",
    },
    people: [
      {
        id: "kunle",
        name: "Kunle Afolabi",
        initials: "KA",
        detail: "Developer, assigned",
      },
      {
        id: "kemi",
        name: "Kemi Ojo",
        initials: "KO",
        detail: "Careseeker, affected",
      },
    ],
    resolveSummary: {
      webhookReplay: "Succeeded at 10:12 AM",
      bookingOutcome: "Marked as paid",
      userNotified: "Notified by email",
    },
  },
};

export function getAdminLogDetail(id: string) {
  const key = id.toLowerCase();
  if (adminLogDetails[key]) return structuredClone(adminLogDetails[key]);

  const listItem = adminLogList.find(
    (item) => item.id === key || item.action === id,
  );
  if (!listItem) return null;

  return {
    id: listItem.id,
    action: listItem.action,
    loggedAtLabel: listItem.whenLabel,
    loggedBy: listItem.actor,
    status: listItem.status,
    alert: `${listItem.action} needs a developer look. Entity ${listItem.entityType} ${listItem.entityId}.`,
    actor: listItem.actor,
    entityType: listItem.entityType,
    entityId: listItem.entityId,
    reason: listItem.reason,
    description: `Automatic log for ${listItem.action}. Reason: ${listItem.reason}.`,
    attachment: {
      name: "event-payload.json",
      sizeLabel: "1 KB",
    },
    errorMessage: `${listItem.action}\nreason: ${listItem.reason}\nentity: ${listItem.entityType} ${listItem.entityId}`,
    environmentLabel: "Production",
    endpoint: "—",
    requestId: "—",
    environment: "Production",
    occurrences: "1 time",
    notes: [],
    booking: {
      id: "",
      code: "—",
      paymentBadge: "Unpaid",
      careseekerName: "—",
      amountLabel: "—",
      paymentStatus: "—",
      paidByLabel: "—",
    },
    people: [
      {
        id: "dev",
        name: "On-call developer",
        initials: "OD",
        detail: "Developer, assigned",
      },
    ],
    resolveSummary: {
      webhookReplay: "Not applicable",
      bookingOutcome: "No change",
      userNotified: "Not notified",
    },
  } satisfies AdminLogDetail;
}
