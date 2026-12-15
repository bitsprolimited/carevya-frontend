export type AdminCareseekerStatus =
  | "active"
  | "suspended"
  | "open_report"
  | "deletion_requested";

export type AdminCareseekerListItem = {
  id: string;
  name: string;
  initials: string;
  caringForName: string;
  caringForDetail: string;
  area: string;
  bookings: number;
  status: AdminCareseekerStatus;
};

export type AdminLovedOneSummary = {
  id: string;
  name: string;
  initials: string;
  profileComplete: boolean;
  detail: string;
  careNote: string;
};

export type AdminCareseekerBooking = {
  id: string;
  caregiverName: string;
  caregiverInitials: string;
  code: string;
  careType: string;
  dateLabel: string;
  priceLabel: string;
  status: "held" | "accepted" | "pending" | "declined" | "completed";
};

export type AdminCareseekerActivity = {
  id: string;
  text: string;
  timeLabel: string;
};

export type AdminCareseekerProfile = {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  avatarUrl?: string | null;
  accountType: string;
  status: AdminCareseekerStatus;
  statusLabel: string;
  area: string;
  email: string;
  phone: string;
  joinedLabel: string;
  lovedOnes: AdminLovedOneSummary[];
  bookings: AdminCareseekerBooking[];
  account: {
    phoneVerified: string;
    lastActive: string;
    reportsFiled: string;
    reviewsLeft: string;
    passwordReset?: string;
  };
  recentActivity: AdminCareseekerActivity[];
};

export type AdminLovedOneProfile = {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  profileComplete: boolean;
  managedById: string;
  managedByName: string;
  managedByRelation: string;
  updatedLabel: string;
  age: number;
  bornLabel: string;
  livesIn: string;
  lga: string;
  speaks: string;
  prefers: string;
  careType: string;
  careTypeDetail: string;
  fullName: string;
  relationship: string;
  dateOfBirth: string;
  gender: string;
  homeAddress: string;
  conditions: Array<{ label: string; tone: "blue" | "purple" }>;
  mobility: string;
  allergies: string;
  medicines: string;
  currentBooking?: {
    statusLabel: string;
    code: string;
    title: string;
    detail: string;
  };
  careTeam: Array<{
    id: string;
    name: string;
    initials: string;
    role: string;
  }>;
  emergencyContact: {
    name: string;
    initials: string;
    relation: string;
    phone: string;
  };
};

export const careseekerAreaFilters = [
  { value: "all", label: "All areas" },
  { value: "yaba", label: "Yaba" },
  { value: "ikeja", label: "Ikeja" },
  { value: "surulere", label: "Surulere" },
  { value: "lekki", label: "Lekki" },
] as const;

export const careseekerSortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "bookings", label: "Most bookings" },
] as const;

export const careseekerResetReasons = [
  "Careseeker asked for help",
  "Suspected account compromise",
  "Could not sign in after device change",
  "Other",
] as const;

export const careseekerSuspendReasons = [
  "Open report under review",
  "Payment dispute",
  "Policy violation",
  "Abuse of platform",
  "Other",
] as const;

export const careseekerStatusStyles: Record<
  AdminCareseekerStatus,
  { label: string; className: string; dot: string }
> = {
  active: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  suspended: {
    label: "Suspended",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-danger",
  },
  open_report: {
    label: "Open report",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  deletion_requested: {
    label: "Deletion requested",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
};

export const bookingStatusStyles = {
  held: {
    label: "Held",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  accepted: {
    label: "Accepted",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  declined: {
    label: "Declined",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
} as const;

export const adminCareseekerList: AdminCareseekerListItem[] = [
  {
    id: "grace-bills",
    name: "Grace Bills",
    initials: "GB",
    caringForName: "Folake Adebayo",
    caringForDetail: "Mother, 74",
    area: "Yaba",
    bookings: 12,
    status: "active",
  },
  {
    id: "kemi-ojo",
    name: "Kemi Ojo",
    initials: "KO",
    caringForName: "Ade Ojo",
    caringForDetail: "Father, 81",
    area: "Ikeja",
    bookings: 8,
    status: "active",
  },
  {
    id: "chidi-okafor",
    name: "Chidi Okafor",
    initials: "CO",
    caringForName: "Ngozi Okafor",
    caringForDetail: "Mother, 69",
    area: "Surulere",
    bookings: 5,
    status: "open_report",
  },
  {
    id: "amina-bello",
    name: "Amina Bello",
    initials: "AB",
    caringForName: "Hassan Bello",
    caringForDetail: "Uncle, 72",
    area: "Lekki",
    bookings: 3,
    status: "active",
  },
  {
    id: "tunde-bakare",
    name: "Tunde Bakare",
    initials: "TB",
    caringForName: "Bisi Bakare",
    caringForDetail: "Mother, 77",
    area: "Yaba",
    bookings: 9,
    status: "deletion_requested",
  },
  {
    id: "ngozi-uche",
    name: "Ngozi Uche",
    initials: "NU",
    caringForName: "Ifeanyi Uche",
    caringForDetail: "Father, 80",
    area: "Ikeja",
    bookings: 6,
    status: "active",
  },
  {
    id: "david-okorie",
    name: "David Okorie",
    initials: "DO",
    caringForName: "Ada Okorie",
    caringForDetail: "Aunt, 68",
    area: "Surulere",
    bookings: 2,
    status: "suspended",
  },
  {
    id: "fatima-yusuf",
    name: "Fatima Yusuf",
    initials: "FY",
    caringForName: "Aisha Yusuf",
    caringForDetail: "Mother, 71",
    area: "Lekki",
    bookings: 11,
    status: "active",
  },
  {
    id: "emeka-daniels",
    name: "Emeka Daniels",
    initials: "ED",
    caringForName: "Chioma Daniels",
    caringForDetail: "Wife, 58",
    area: "Yaba",
    bookings: 4,
    status: "active",
  },
  {
    id: "blessing-ugo",
    name: "Blessing Ugo",
    initials: "BU",
    caringForName: "Obinna Ugo",
    caringForDetail: "Father, 76",
    area: "Ikeja",
    bookings: 7,
    status: "deletion_requested",
  },
];

const graceProfile: AdminCareseekerProfile = {
  id: "grace-bills",
  name: "Grace Bills",
  firstName: "Grace",
  initials: "GB",
  accountType: "Family",
  status: "active",
  statusLabel: "Active",
  area: "Yaba, Lagos",
  email: "grace.bills@gmail.com",
  phone: "+234 816 123 4567",
  joinedLabel: "12 Aug 2026",
  lovedOnes: [
    {
      id: "folake-adebayo",
      name: "Folake Adebayo",
      initials: "FA",
      profileComplete: true,
      detail: "Mother, 74 years, Yaba",
      careNote: "Live-in care with Emeka Okonkwo until 14 Nov.",
    },
    {
      id: "babatunde-adebayo",
      name: "Babatunde Adebayo",
      initials: "BA",
      profileComplete: true,
      detail: "Father, 79 years, Yaba",
      careNote: "Day care with Amina Bello on weekdays.",
    },
  ],
  bookings: [
    {
      id: "b1",
      caregiverName: "Emeka Okonkwo",
      caregiverInitials: "EO",
      code: "#CV-2041",
      careType: "Live-in, Non-clinical",
      dateLabel: "Thu 15 Oct",
      priceLabel: "₦185,000",
      status: "held",
    },
    {
      id: "b2",
      caregiverName: "Chinedu Obi",
      caregiverInitials: "CO",
      code: "#CV-2047",
      careType: "Transport to clinic",
      dateLabel: "Sat 17 Oct",
      priceLabel: "₦8,000",
      status: "accepted",
    },
    {
      id: "b3",
      caregiverName: "Amina Bello",
      caregiverInitials: "AB",
      code: "#CV-2052",
      careType: "Non-clinical care",
      dateLabel: "Wed 21 Oct",
      priceLabel: "₦12,500",
      status: "pending",
    },
    {
      id: "b4",
      caregiverName: "Ngozi Uche",
      caregiverInitials: "NU",
      code: "#CV-2039",
      careType: "Non-clinical care",
      dateLabel: "Tue 20 Oct",
      priceLabel: "₦10,000",
      status: "declined",
    },
  ],
  account: {
    phoneVerified: "Yes, 12 Aug 2026",
    lastActive: "Today, 8:15 AM",
    reportsFiled: "None",
    reviewsLeft: "2",
  },
  recentActivity: [
    {
      id: "a1",
      text: "Paid ₦185,000 for #CV-2041",
      timeLabel: "12 Oct, 4:12 PM",
    },
    {
      id: "a2",
      text: "Updated Folake’s medicines",
      timeLabel: "12 Oct, 9:30 AM",
    },
    {
      id: "a3",
      text: "Booked transport to clinic with Chinedu",
      timeLabel: "10 Oct, 1:05 PM",
    },
  ],
};

const folakeProfile: AdminLovedOneProfile = {
  id: "folake-adebayo",
  name: "Folake Adebayo",
  firstName: "Folake",
  initials: "FA",
  profileComplete: true,
  managedById: "grace-bills",
  managedByName: "Grace Bills",
  managedByRelation: "daughter",
  updatedLabel: "Updated 14 Oct 2026",
  age: 74,
  bornLabel: "Born 12 Mar 1952",
  livesIn: "Yaba, Lagos",
  lga: "Lagos Mainland LGA",
  speaks: "English, Yoruba",
  prefers: "Prefers Yoruba at home",
  careType: "Live-in care",
  careTypeDetail: "Personal care",
  fullName: "Folake Adebayo",
  relationship: "Mother",
  dateOfBirth: "12 March 1952 (74 years)",
  gender: "Female",
  homeAddress: "14 Herbert Macaulay Way, Yaba, Lagos",
  conditions: [
    { label: "Hypertension", tone: "blue" },
    { label: "Arthritis (knees)", tone: "purple" },
  ],
  mobility: "Walks with some help (uses a walking stick)",
  allergies: "Penicillin, causes a rash",
  medicines: "3 daily medicines, needs reminders",
  currentBooking: {
    statusLabel: "In progress",
    code: "#CV-2041",
    title: "Live-in care until 14 Nov",
    detail: "with Emeka Okonkwo, started Thu 15 Oct",
  },
  careTeam: [
    {
      id: "emeka-okonkwo",
      name: "Emeka Okonkwo",
      initials: "EO",
      role: "Live-in caregiver, 15 Oct to 14 Nov",
    },
    {
      id: "chinedu-obi",
      name: "Chinedu Obi",
      initials: "CO",
      role: "Transport to clinic, Sat 17 Oct",
    },
  ],
  emergencyContact: {
    name: "Tunde Adebayo",
    initials: "TA",
    relation: "Son",
    phone: "+234 803 123 4567",
  },
};

export function getAdminCareseekerProfile(
  id: string,
): AdminCareseekerProfile | undefined {
  if (id === graceProfile.id) return structuredClone(graceProfile);
  const listItem = adminCareseekerList.find((item) => item.id === id);
  if (!listItem) return undefined;
  const profile = structuredClone(graceProfile);
  const firstName = listItem.name.split(" ")[0] ?? listItem.name;
  return {
    ...profile,
    id: listItem.id,
    name: listItem.name,
    firstName,
    initials: listItem.initials,
    area: `${listItem.area}, Lagos`,
    status: listItem.status,
    statusLabel: careseekerStatusStyles[listItem.status].label,
    lovedOnes: [
      {
        id: `${listItem.id}-loved-one`,
        name: listItem.caringForName,
        initials: listItem.caringForName
          .split(" ")
          .map((part) => part[0] ?? "")
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        profileComplete: true,
        detail: `${listItem.caringForDetail}, ${listItem.area}`,
        careNote: "Care details available on their profile.",
      },
    ],
  };
}

export function getAdminLovedOneProfile(
  careseekerId: string,
  lovedOneId: string,
): AdminLovedOneProfile | undefined {
  if (
    careseekerId === folakeProfile.managedById &&
    lovedOneId === folakeProfile.id
  ) {
    return structuredClone(folakeProfile);
  }

  const careseeker = getAdminCareseekerProfile(careseekerId);
  const lovedOne = careseeker?.lovedOnes.find((item) => item.id === lovedOneId);
  if (!careseeker || !lovedOne) return undefined;

  const profile = structuredClone(folakeProfile);
  return {
    ...profile,
    id: lovedOne.id,
    name: lovedOne.name,
    firstName: lovedOne.name.split(" ")[0] ?? lovedOne.name,
    initials: lovedOne.initials,
    managedById: careseeker.id,
    managedByName: careseeker.name,
    managedByRelation: "family",
    fullName: lovedOne.name,
    livesIn: careseeker.area,
    homeAddress: careseeker.area,
  };
}
