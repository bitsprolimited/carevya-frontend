export type SupportTicketKind = "help" | "issue";
export type SupportTicketStatus = "pending" | "in_review" | "waiting_on_admin" | "solved" | "closed";
export type SupportChannel =
  | "In-app chat"
  | "Email"
  | "Report form"
  | "WhatsApp"
  | "Phone";

export type SupportListItem = {
  id: string;
  fromName: string;
  fromInitials: string;
  fromRole: "Careseeker" | "Caregiver";
  subject: string;
  kindLabel: string;
  kind: SupportTicketKind;
  channel: SupportChannel;
  receivedLabel: string;
  status: SupportTicketStatus;
  unread?: boolean;
};

export type SupportMessage = {
  id: string;
  from: "user" | "admin";
  authorName: string;
  body: string;
  timeLabel: string;
};

export type SupportConversation = {
  id: string;
  userName: string;
  userFirstName: string;
  userInitials: string;
  userRole: "Careseeker" | "Caregiver";
  accountHref: string;
  subtitle: string;
  statusLabel: string;
  statusTone: "waiting" | "pending" | "solved";
  kindLabel: string;
  kind: SupportTicketKind;
  preview: string;
  timeLabel: string;
  unread?: boolean;
  bookingCode: string;
  bookingId: string;
  caregiverName: string;
  careLabel: string;
  paymentLabel: string;
  pastTicketsLabel: string;
  messages: SupportMessage[];
  reportDefaults: {
    type: string;
    bookingLabel: string;
    aboutName: string;
    aboutInitials: string;
    aboutDetail: string;
    summary: string;
    messageCount: number;
  };
};

export const supportSortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
] as const;

export const supportReportTypes = [
  "Caregiver was late",
  "Caregiver left shift early",
  "Caregiver didn't show up",
  "Payment or price issue",
  "Rude or unsafe behaviour",
  "Other",
] as const;

export const supportTicketStatusStyles: Record<
  SupportTicketStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  in_review: {
    label: "In Review",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  waiting_on_admin: {
    label: "Waiting on admin",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  solved: {
    label: "Solved",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  closed: {
    label: "Closed",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

export const supportInboxList: SupportListItem[] = [
  {
    id: "tunde-bakare",
    fromName: "Tunde Bakare",
    fromInitials: "TB",
    fromRole: "Careseeker",
    subject: "Ngozi came late two days in a row",
    kindLabel: "Report an issue",
    kind: "issue",
    channel: "In-app chat",
    receivedLabel: "Today, 10:05 AM",
    status: "in_review",
  },
  {
    id: "amina-bello",
    fromName: "Amina Bello",
    fromInitials: "AB",
    fromRole: "Caregiver",
    subject: "My withdrawal was put on hold",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "Email",
    receivedLabel: "21 Oct, 3:10 PM",
    status: "pending",
  },
  {
    id: "tobi-adeleke",
    fromName: "Tobi Adeleke",
    fromInitials: "TA",
    fromRole: "Careseeker",
    subject: "Caregiver left shift early",
    kindLabel: "Report an issue",
    kind: "issue",
    channel: "Report form",
    receivedLabel: "Today, 9:12 AM",
    status: "pending",
  },
  {
    id: "kemi-ojo",
    fromName: "Kemi Ojo",
    fromInitials: "KO",
    fromRole: "Careseeker",
    subject: "How do I confirm care from my phone?",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "In-app chat",
    receivedLabel: "Today, 9:58 AM",
    status: "pending",
    unread: true,
  },
  {
    id: "blessing-eze",
    fromName: "Blessing Eze",
    fromInitials: "BE",
    fromRole: "Caregiver",
    subject: "When will I get paid for #CV-2034?",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "In-app chat",
    receivedLabel: "Today, 9:20 AM",
    status: "pending",
    unread: true,
  },
  {
    id: "grace-bills",
    fromName: "Grace Bills",
    fromInitials: "GB",
    fromRole: "Careseeker",
    subject: "Thanks, I'll send his details.",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "In-app chat",
    receivedLabel: "Yesterday",
    status: "pending",
  },
  {
    id: "samuel-ade",
    fromName: "Samuel Ade",
    fromInitials: "SA",
    fromRole: "Careseeker",
    subject: "Need help changing a booking date",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "Email",
    receivedLabel: "20 Oct, 4:02 PM",
    status: "pending",
  },
  {
    id: "chinedu-obi",
    fromName: "Chinedu Obi",
    fromInitials: "CO",
    fromRole: "Caregiver",
    subject: "Careseeker asked for cash outside CareVYA",
    kindLabel: "Report an issue",
    kind: "issue",
    channel: "Report form",
    receivedLabel: "19 Oct, 11:40 AM",
    status: "pending",
  },
  {
    id: "ngozi-uche",
    fromName: "Ngozi Uche",
    fromInitials: "NU",
    fromRole: "Caregiver",
    subject: "How do I upload a new First Aid cert?",
    kindLabel: "Help & Support",
    kind: "help",
    channel: "In-app chat",
    receivedLabel: "18 Oct, 2:15 PM",
    status: "closed",
  },
];

const conversationSeeds: SupportConversation[] = [
  {
    id: "tunde-bakare",
    userName: "Tunde Bakare",
    userFirstName: "Tunde",
    userInitials: "TB",
    userRole: "Careseeker",
    accountHref: "/admin/careseekers/tunde-bakare",
    subtitle: "Careseeker, booking #CV-2058",
    statusLabel: "Waiting on admin",
    statusTone: "waiting",
    kindLabel: "Report an issue",
    kind: "issue",
    preview: "Today she came at 9:55. I want this o...",
    timeLabel: "10:21 AM",
    bookingCode: "#CV-2058",
    bookingId: "cv-2058",
    caregiverName: "Ngozi Uche",
    careLabel: "Day care, 19 to 23 Oct",
    paymentLabel: "₦50,000 held",
    pastTicketsLabel: "None",
    messages: [
      {
        id: "m1",
        from: "user",
        authorName: "Tunde Bakare",
        body: "Ngozi came late two days in a row. Yesterday she arrived at 9:40. My dad needs his breakfast and meds by 8.",
        timeLabel: "10:05 AM",
      },
      {
        id: "m2",
        from: "admin",
        authorName: "Adaeze",
        body: "Sorry about that, Tunde. I've noted the late arrivals on #CV-2058. Can you confirm what time she arrived today?",
        timeLabel: "10:12 AM",
      },
      {
        id: "m3",
        from: "user",
        authorName: "Tunde Bakare",
        body: "Today she came at 9:55. I want this on record. If it happens again I'll need someone else.",
        timeLabel: "10:21 AM",
      },
      {
        id: "m4",
        from: "admin",
        authorName: "Adaeze",
        body: "Understood. I'll follow up with Ngozi and keep payment held while we look into this.",
        timeLabel: "10:24 AM",
      },
    ],
    reportDefaults: {
      type: "Caregiver was late",
      bookingLabel: "#CV-2058, Day care",
      aboutName: "Ngozi Uche",
      aboutInitials: "NU",
      aboutDetail: "Caregiver, day care",
      summary:
        "Tunde says Ngozi arrived at 9:40 AM on 21 Oct and 9:55 AM on 22 Oct. The booking starts at 8:00 AM. His father waits for breakfast.",
      messageCount: 4,
    },
  },
  {
    id: "kemi-ojo",
    userName: "Kemi Ojo",
    userFirstName: "Kemi",
    userInitials: "KO",
    userRole: "Careseeker",
    accountHref: "/admin/careseekers/kemi-ojo",
    subtitle: "Careseeker, booking #CV-2034",
    statusLabel: "Pending",
    statusTone: "pending",
    kindLabel: "Help & Support",
    kind: "help",
    preview: "How do I confirm care from my phone?",
    timeLabel: "9:58 AM",
    unread: true,
    bookingCode: "#CV-2034",
    bookingId: "cv-2034",
    caregiverName: "Blessing Eze",
    careLabel: "Live-in, 12 to 18 Oct",
    paymentLabel: "₦90,000 held",
    pastTicketsLabel: "1 closed",
    messages: [
      {
        id: "m1",
        from: "user",
        authorName: "Kemi Ojo",
        body: "How do I confirm care from my phone? The booking ended yesterday.",
        timeLabel: "9:58 AM",
      },
    ],
    reportDefaults: {
      type: "Other",
      bookingLabel: "#CV-2034, Live-in",
      aboutName: "Blessing Eze",
      aboutInitials: "BE",
      aboutDetail: "Caregiver, live-in",
      summary: "Kemi needs help confirming care from her phone.",
      messageCount: 1,
    },
  },
  {
    id: "blessing-eze",
    userName: "Blessing Eze",
    userFirstName: "Blessing",
    userInitials: "BE",
    userRole: "Caregiver",
    accountHref: "/admin/caregivers/blessing-eze",
    subtitle: "Caregiver, booking #CV-2034",
    statusLabel: "Pending",
    statusTone: "pending",
    kindLabel: "Help & Support",
    kind: "help",
    preview: "When will I get paid for #CV-2034?",
    timeLabel: "9:20 AM",
    unread: true,
    bookingCode: "#CV-2034",
    bookingId: "cv-2034",
    caregiverName: "Blessing Eze",
    careLabel: "Live-in, 12 to 18 Oct",
    paymentLabel: "₦81,000 available",
    pastTicketsLabel: "None",
    messages: [
      {
        id: "m1",
        from: "user",
        authorName: "Blessing Eze",
        body: "When will I get paid for #CV-2034? Care was confirmed two days ago.",
        timeLabel: "9:20 AM",
      },
    ],
    reportDefaults: {
      type: "Payment or price issue",
      bookingLabel: "#CV-2034, Live-in",
      aboutName: "Kemi Ojo",
      aboutInitials: "KO",
      aboutDetail: "Careseeker",
      summary: "Blessing is asking when payout for #CV-2034 will land.",
      messageCount: 1,
    },
  },
  {
    id: "amina-bello",
    userName: "Amina Bello",
    userFirstName: "Amina",
    userInitials: "AB",
    userRole: "Caregiver",
    accountHref: "/admin/caregivers/amina-bello",
    subtitle: "Caregiver, withdrawal WD-0415",
    statusLabel: "Pending",
    statusTone: "pending",
    kindLabel: "Help & Support",
    kind: "help",
    preview: "My withdrawal was put on hold",
    timeLabel: "Yesterday",
    bookingCode: "—",
    bookingId: "",
    caregiverName: "Amina Bello",
    careLabel: "Withdrawal review",
    paymentLabel: "₦120,000 on hold",
    pastTicketsLabel: "None",
    messages: [
      {
        id: "m1",
        from: "user",
        authorName: "Amina Bello",
        body: "My withdrawal was put on hold. The bank account is mine — can someone check?",
        timeLabel: "Yesterday, 3:10 PM",
      },
    ],
    reportDefaults: {
      type: "Other",
      bookingLabel: "No linked booking",
      aboutName: "Amina Bello",
      aboutInitials: "AB",
      aboutDetail: "Caregiver",
      summary: "Amina's withdrawal WD-0415 was held for a name mismatch.",
      messageCount: 1,
    },
  },
  {
    id: "grace-bills",
    userName: "Grace Bills",
    userFirstName: "Grace",
    userInitials: "GB",
    userRole: "Careseeker",
    accountHref: "/admin/careseekers/grace-bills",
    subtitle: "Careseeker, general help",
    statusLabel: "Pending",
    statusTone: "pending",
    kindLabel: "Help & Support",
    kind: "help",
    preview: "Thanks, I'll send his details.",
    timeLabel: "Yesterday",
    bookingCode: "—",
    bookingId: "",
    caregiverName: "—",
    careLabel: "Account help",
    paymentLabel: "—",
    pastTicketsLabel: "2 closed",
    messages: [
      {
        id: "m1",
        from: "admin",
        authorName: "Adaeze",
        body: "Please send your loved one's details and we'll update the profile.",
        timeLabel: "Yesterday, 1:02 PM",
      },
      {
        id: "m2",
        from: "user",
        authorName: "Grace Bills",
        body: "Thanks, I'll send his details.",
        timeLabel: "Yesterday, 1:18 PM",
      },
    ],
    reportDefaults: {
      type: "Other",
      bookingLabel: "No linked booking",
      aboutName: "Grace Bills",
      aboutInitials: "GB",
      aboutDetail: "Careseeker",
      summary: "Grace is updating loved-one profile details.",
      messageCount: 2,
    },
  },
];

export function getSupportConversations() {
  return conversationSeeds;
}

export function getSupportConversation(id: string) {
  const key = id.toLowerCase();
  const found = conversationSeeds.find((item) => item.id === key);
  if (found) return found;

  const listItem = supportInboxList.find((item) => item.id === key);
  if (!listItem) return null;

  return {
    id: listItem.id,
    userName: listItem.fromName,
    userFirstName: listItem.fromName.split(" ")[0] ?? listItem.fromName,
    userInitials: listItem.fromInitials,
    userRole: listItem.fromRole,
    accountHref:
      listItem.fromRole === "Caregiver"
        ? `/admin/caregivers/${listItem.id}`
        : `/admin/careseekers/${listItem.id}`,
    subtitle: `${listItem.fromRole}`,
    statusLabel: supportTicketStatusStyles[listItem.status].label,
    statusTone:
      listItem.status === "in_review" || listItem.status === "waiting_on_admin"
        ? "waiting"
        : listItem.status === "solved" || listItem.status === "closed"
          ? "solved"
          : "pending",
    kindLabel: listItem.kindLabel,
    kind: listItem.kind,
    preview: listItem.subject,
    timeLabel: listItem.receivedLabel,
    unread: listItem.unread,
    bookingCode: "—",
    bookingId: "",
    caregiverName: "—",
    careLabel: "—",
    paymentLabel: "—",
    pastTicketsLabel: "None",
    messages: [
      {
        id: "m1",
        from: "user" as const,
        authorName: listItem.fromName,
        body: listItem.subject,
        timeLabel: listItem.receivedLabel,
      },
    ],
    reportDefaults: {
      type: supportReportTypes[0],
      bookingLabel: "No linked booking",
      aboutName: listItem.fromName,
      aboutInitials: listItem.fromInitials,
      aboutDetail: listItem.fromRole,
      summary: listItem.subject,
      messageCount: 1,
    },
  } satisfies SupportConversation;
}
