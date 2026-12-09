export type AdminNotificationCategory =
  | "verifications"
  | "reports"
  | "payments"
  | "support"
  | "bookings"
  | "reviews";

export type AdminNotificationTone =
  | "danger"
  | "amber"
  | "blue"
  | "violet"
  | "emerald"
  | "rose";

export type AdminNotificationItem = {
  id: string;
  category: AdminNotificationCategory;
  title: string;
  body: string;
  timeLabel: string;
  dayGroup: "Today" | "Yesterday" | "Earlier";
  unread: boolean;
  tone: AdminNotificationTone;
  href: string;
};

export const adminNotifications: AdminNotificationItem[] = [
  {
    id: "n1",
    category: "reports",
    title: "Urgent report R-124 opened",
    body: "Tobi Adeleke says the caregiver left his father's overnight shift at 2:15 AM.",
    timeLabel: "9:12 AM",
    dayGroup: "Today",
    unread: true,
    tone: "danger",
    href: "/admin/reports/r-124",
  },
  {
    id: "n2",
    category: "verifications",
    title: "Zainab Musa has waited 3 days",
    body: "Her caregiver application is now overdue for review.",
    timeLabel: "9:00 AM",
    dayGroup: "Today",
    unread: true,
    tone: "amber",
    href: "/admin/verifications/zainab-musa",
  },
  {
    id: "n3",
    category: "payments",
    title: "New withdrawal request",
    body: "Emeka Okonkwo asked to withdraw ₦75,600 to GTBank **** 4821.",
    timeLabel: "8:14 AM",
    dayGroup: "Today",
    unread: true,
    tone: "blue",
    href: "/admin/transactions",
  },
  {
    id: "n4",
    category: "bookings",
    title: "#CV-2034 is waiting for confirmation",
    body: "Kemi Ojo hasn't confirmed care in 4 days. You can mark it completed.",
    timeLabel: "7:10 AM",
    dayGroup: "Today",
    unread: false,
    tone: "amber",
    href: "/admin/bookings/cv-2034",
  },
  {
    id: "n5",
    category: "payments",
    title: "Withdrawal held: name mismatch",
    body: "WD-0415 account name doesn't match Amina Bello's verified ID.",
    timeLabel: "6:12 PM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "rose",
    href: "/admin/transactions",
  },
  {
    id: "n6",
    category: "reviews",
    title: "Review flagged",
    body: "Blessing Eze flagged Samuel Ade's review for abusive language.",
    timeLabel: "2:20 PM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "violet",
    href: "/admin/caregivers",
  },
  {
    id: "n7",
    category: "support",
    title: "New support message",
    body: "Blessing Eze asked when she'll be paid for #CV-2034.",
    timeLabel: "9:20 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "emerald",
    href: "/admin/support/blessing-eze",
  },
  {
    id: "n8",
    category: "verifications",
    title: "New caregiver application",
    body: "Halima Yusuf submitted documents for clinical care verification.",
    timeLabel: "4:40 PM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "amber",
    href: "/admin/verifications",
  },
  {
    id: "n9",
    category: "reports",
    title: "Report R-123 needs a first look",
    body: "Blessing Eze raised a payment or price issue on #CV-2034.",
    timeLabel: "1:05 PM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "danger",
    href: "/admin/reports/r-123",
  },
  {
    id: "n10",
    category: "payments",
    title: "Refund RF-021 waiting approval",
    body: "Tobi Adeleke wants ₦15,000 back after report R-124.",
    timeLabel: "11:30 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "blue",
    href: "/admin/transactions",
  },
  {
    id: "n11",
    category: "bookings",
    title: "Booking #CV-2058 disputed",
    body: "Tunde Bakare reported Ngozi arriving late two days in a row.",
    timeLabel: "10:05 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "amber",
    href: "/admin/bookings/cv-2058",
  },
  {
    id: "n12",
    category: "support",
    title: "Help request from Kemi Ojo",
    body: "She asked how to confirm care from her phone.",
    timeLabel: "9:58 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "emerald",
    href: "/admin/support/kemi-ojo",
  },
  {
    id: "n13",
    category: "verifications",
    title: "Reference still pending",
    body: "Zainab Musa's second reference hasn't confirmed yet.",
    timeLabel: "8:15 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "amber",
    href: "/admin/verifications",
  },
  {
    id: "n14",
    category: "payments",
    title: "Commission summary ready",
    body: "This week's commission earned is ₦352,100 from 22 bookings.",
    timeLabel: "7:00 AM",
    dayGroup: "Yesterday",
    unread: false,
    tone: "blue",
    href: "/admin/transactions",
  },
];
