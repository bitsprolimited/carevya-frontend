export type AdminCaregiverStatus = "active" | "suspended" | "deactivated";

export type AdminCaregiverListItem = {
  id: string;
  name: string;
  initials: string;
  careType: string;
  arrangements: string;
  bookings: number;
  totalEarnedLabel: string;
  status: AdminCaregiverStatus;
};

export type AdminCaregiverQualification = {
  id: string;
  title: string;
  detail: string;
  status: "checked" | "reference_checked" | "accepted" | "expired";
  statusLabel: string;
};

export type AdminCaregiverCheck = {
  id: string;
  label: string;
  statusLabel: string;
  tone: "success" | "danger" | "warning";
  note?: string;
  children?: Array<{
    name: string;
    detail: string;
    statusLabel: string;
  }>;
};

export type AdminCaregiverDocument = {
  id: string;
  fileName: string;
  sizeLabel: string;
  uploadedLabel: string;
};

export type AdminCaregiverBooking = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  dates: string;
  priceLabel: string;
  status: "held" | "completed" | "cancelled";
};

export type AdminCaregiverReview = {
  id: string;
  author: string;
  rating: string;
  dateLabel: string;
  body: string;
};

export type AdminCaregiverProfile = {
  id: string;
  name: string;
  firstName: string;
  fullName: string;
  email: string;
  phone: string;
  initials: string;
  rating: string;
  reviewCount: number;
  idVerified: boolean;
  status: AdminCaregiverStatus;
  statusLabel: string;
  bio: string;
  experience: string;
  careType: string;
  primaryCareSetting: string;
  gender: string;
  longestLiveIn: string;
  travelDistance: string;
  specializations: string[];
  skills: string[];
  arrangements: string[];
  languages: string[];
  areas: string[];
  dateOfBirth: string;
  address: string;
  state: string;
  lga: string;
  joinedLabel: string;
  lastActiveLabel: string;
  openReports: string;
  responseRate: string;
  passwordResetLabel?: string;
  rates: Array<{ label: string; value: string }>;
  availability: Array<{ label: string; value: string }>;
  qualifications: AdminCaregiverQualification[];
  expiredQualifications: number;
  verificationIssues: number;
  checks: AdminCaregiverCheck[];
  documents: AdminCaregiverDocument[];
  bookings: AdminCaregiverBooking[];
  earnings: {
    totalEarnedLabel: string;
    onHoldLabel: string;
    availableLabel: string;
    payoutAccount: string;
  };
  reviews: AdminCaregiverReview[];
  activeBookingCode?: string;
};

export const caregiverCareTypeFilters = [
  { value: "all", label: "All care types" },
  { value: "non_clinical", label: "Non-clinical care" },
  { value: "clinical", label: "Clinical care" },
  { value: "personal", label: "Personal / specialized" },
] as const;

export const caregiverSortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "earned", label: "Highest earned" },
  { value: "bookings", label: "Most bookings" },
] as const;

export const resetPasswordReasons = [
  "Caregiver asked for help.",
  "Suspected account compromise.",
  "Could not sign in after device change.",
  "Other",
] as const;

export const suspendReasons = [
  "First Aid & CPR certificate expired",
  "Open report under review",
  "Payment dispute",
  "Policy violation",
  "Other",
] as const;

export const suspendUntilOptions = [
  "He uploads a valid certificate",
  "7 days",
  "30 days",
  "Until admin lifts it",
] as const;

export const deleteReasons = [
  "Caregiver asked us to close his account.",
  "Duplicate account",
  "Fraud / abuse",
  "Inactive for too long",
  "Other",
] as const;

export const caregiverStatusStyles: Record<
  AdminCaregiverStatus,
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
  deactivated: {
    label: "Deactivated",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

export const adminCaregiverList: AdminCaregiverListItem[] = [
  {
    id: "emeka-okonkwo",
    name: "Emeka Okonkwo",
    initials: "EO",
    careType: "Non-clinical care",
    arrangements: "Live-in, Full day",
    bookings: 18,
    totalEarnedLabel: "₦1,240,600",
    status: "active",
  },
  {
    id: "grace-okafor",
    name: "Grace Okafor",
    initials: "GO",
    careType: "Clinical care",
    arrangements: "Overnight",
    bookings: 12,
    totalEarnedLabel: "₦980,400",
    status: "active",
  },
  {
    id: "kemi-lawal",
    name: "Kemi Lawal",
    initials: "KL",
    careType: "Non-clinical care",
    arrangements: "Part-time",
    bookings: 7,
    totalEarnedLabel: "₦412,000",
    status: "suspended",
  },
  {
    id: "ibrahim-musa",
    name: "Ibrahim Musa",
    initials: "IM",
    careType: "Personal / specialized",
    arrangements: "Live-in",
    bookings: 9,
    totalEarnedLabel: "₦655,200",
    status: "active",
  },
  {
    id: "amaka-eze",
    name: "Amaka Eze",
    initials: "AE",
    careType: "Non-clinical care",
    arrangements: "Full day",
    bookings: 15,
    totalEarnedLabel: "₦1,050,000",
    status: "active",
  },
  {
    id: "tunde-balogun",
    name: "Tunde Balogun",
    initials: "TB",
    careType: "Clinical care",
    arrangements: "Overnight, Full day",
    bookings: 5,
    totalEarnedLabel: "₦290,500",
    status: "deactivated",
  },
  {
    id: "halima-yusuf",
    name: "Halima Yusuf",
    initials: "HY",
    careType: "Non-clinical care",
    arrangements: "Live-in",
    bookings: 11,
    totalEarnedLabel: "₦780,100",
    status: "active",
  },
  {
    id: "chidi-okafor",
    name: "Chidi Okafor",
    initials: "CO",
    careType: "Non-clinical care",
    arrangements: "Part-time",
    bookings: 4,
    totalEarnedLabel: "₦188,000",
    status: "active",
  },
  {
    id: "fatima-bello",
    name: "Fatima Bello",
    initials: "FB",
    careType: "Personal / specialized",
    arrangements: "Full day",
    bookings: 8,
    totalEarnedLabel: "₦520,750",
    status: "active",
  },
  {
    id: "ngozi-ade",
    name: "Ngozi Ade",
    initials: "NA",
    careType: "Clinical care",
    arrangements: "Live-in",
    bookings: 3,
    totalEarnedLabel: "₦145,000",
    status: "suspended",
  },
  {
    id: "david-okorie",
    name: "David Okorie",
    initials: "DO",
    careType: "Non-clinical care",
    arrangements: "Overnight",
    bookings: 6,
    totalEarnedLabel: "₦310,000",
    status: "deactivated",
  },
  {
    id: "blessing-ugo",
    name: "Blessing Ugo",
    initials: "BU",
    careType: "Non-clinical care",
    arrangements: "Live-in, Part-time",
    bookings: 14,
    totalEarnedLabel: "₦910,300",
    status: "active",
  },
];

const emekaProfile: AdminCaregiverProfile = {
  id: "emeka-okonkwo",
  name: "Emeka Okonkwo",
  firstName: "Emeka",
  fullName: "Emeka Chinedu Okonkwo",
  email: "emeka.okonkwo@gmail.com",
  phone: "+234 803 555 0142",
  initials: "EO",
  rating: "4.9",
  reviewCount: 32,
  idVerified: true,
  status: "active",
  statusLabel: "Active",
  bio: "I support older adults with daily living, companionship and calm routines. Families trust me to keep clear updates and treat every home with respect.",
  experience: "5+ years",
  careType: "Non-clinical care",
  primaryCareSetting: "Home care",
  gender: "Male",
  longestLiveIn: "Up to 3 months at a time",
  travelDistance: "Up to 10 km",
  specializations: [
    "Companionship",
    "Emergency care",
    "Dementia care",
    "Transport to appointments",
  ],
  skills: [
    "Bathing & grooming",
    "Mobility assistance",
    "Meal preparation",
    "Medication reminders",
    "Active listening",
    "Dementia communication",
  ],
  arrangements: ["Live-in", "Full day", "Part-time"],
  languages: ["English", "Yoruba", "Igbo"],
  areas: ["Yaba", "Surulere", "Ebute Metta", "Akoka"],
  dateOfBirth: "12 Apr 1990",
  address: "18 Montgomery Road, Yaba",
  state: "Lagos",
  lga: "Lagos Mainland",
  joinedLabel: "3 Mar 2026",
  lastActiveLabel: "Today, 9:40 AM",
  openReports: "None",
  responseRate: "96%",
  rates: [
    { label: "Day shift", value: "₦15,000" },
    { label: "Night shift", value: "₦25,000" },
    { label: "Weekly (7 days)", value: "₦85,000" },
    { label: "Monthly live-in", value: "₦250,000" },
  ],
  availability: [
    { label: "Schedule", value: "Full time" },
    { label: "Weekly hours", value: "About 40 hours" },
    { label: "Available to start", value: "Immediately" },
    {
      label: "Open to",
      value: "On-call, overnight, weekends, emergencies, short visits (4 hrs min).",
    },
  ],
  qualifications: [
    {
      id: "q1",
      title: "Registered nurse licence",
      detail: "NMC/RN/12345, Nursing Council of Nigeria",
      status: "checked",
      statusLabel: "Checked",
    },
    {
      id: "q2",
      title: "Home caregiver, Sunrise Home Care",
      detail: "2019 to 2025",
      status: "reference_checked",
      statusLabel: "Reference checked",
    },
    {
      id: "q3",
      title: "Private caregiver, careseeker in Surulere",
      detail: "2016 to 2019",
      status: "accepted",
      statusLabel: "Accepted",
    },
    {
      id: "q4",
      title: "Certificate in Caregiving, Nigerian Red Cross",
      detail: "Issued 2017",
      status: "checked",
      statusLabel: "Checked",
    },
    {
      id: "q5",
      title: "First Aid & CPR, St John Ambulance",
      detail: "Issued 2024, expired Jun 2026",
      status: "expired",
      statusLabel: "Expired",
    },
    {
      id: "q6",
      title: "Dementia Care Training",
      detail: "Issued 2022",
      status: "checked",
      statusLabel: "Checked",
    },
  ],
  expiredQualifications: 1,
  verificationIssues: 1,
  checks: [
    {
      id: "identity",
      label: "Identity (NIN)",
      statusLabel: "Verified",
      tone: "success",
      note: "NIN ending 0191 · verified 4 Mar 2026",
    },
    {
      id: "background",
      label: "Background check",
      statusLabel: "Clear",
      tone: "success",
    },
    {
      id: "address",
      label: "Proof of address",
      statusLabel: "Checked",
      tone: "success",
    },
    {
      id: "references",
      label: "References",
      statusLabel: "Confirmed",
      tone: "success",
      note: "2 of 2 confirmed",
      children: [
        {
          name: "Mrs Adefunke Adebayo",
          detail: "Family employer · +234 803 221 4490",
          statusLabel: "Confirmed",
        },
        {
          name: "Mr John Stones",
          detail: "Former employer · +234 809 114 7721",
          statusLabel: "Confirmed",
        },
      ],
    },
    {
      id: "training",
      label: "Training certificates",
      statusLabel: "Expired",
      tone: "danger",
      note: "First Aid & CPR expired Jun 2026",
    },
  ],
  documents: [
    {
      id: "d1",
      fileName: "NIN-slip-Emeka.pdf",
      sizeLabel: "820 KB",
      uploadedLabel: "4 Mar 2026",
    },
    {
      id: "d2",
      fileName: "Selfie-with-ID.jpg",
      sizeLabel: "1.1 MB",
      uploadedLabel: "4 Mar 2026",
    },
    {
      id: "d3",
      fileName: "Utility-bill-Feb-2026.jpg",
      sizeLabel: "1.4 MB",
      uploadedLabel: "4 Mar 2026",
    },
    {
      id: "d4",
      fileName: "My-nursing-CV.pdf",
      sizeLabel: "640 KB",
      uploadedLabel: "5 Mar 2026",
    },
    {
      id: "d5",
      fileName: "First-aid-and-CPR.pdf",
      sizeLabel: "980 KB",
      uploadedLabel: "5 Mar 2026",
    },
  ],
  bookings: [
    {
      id: "b1",
      code: "#CV-2041",
      title: "Grace Bills",
      subtitle: "Live-in for Folake Adebayo",
      dates: "15 Oct to 14 Nov",
      priceLabel: "₦185,000",
      status: "held",
    },
    {
      id: "b2",
      code: "#CV-1877",
      title: "Kemi Ojo",
      subtitle: "Live-in",
      dates: "1 Sep to 29 Sep",
      priceLabel: "₦84,000",
      status: "completed",
    },
    {
      id: "b3",
      code: "#CV-1830",
      title: "Tunde Bakare",
      subtitle: "Overnight",
      dates: "12 to 18 Sep",
      priceLabel: "₦80,000",
      status: "completed",
    },
    {
      id: "b4",
      code: "#CV-1802",
      title: "Chidi Okafor",
      subtitle: "Full day",
      dates: "1 to 8 Sep",
      priceLabel: "₦140,000",
      status: "completed",
    },
  ],
  earnings: {
    totalEarnedLabel: "₦1,240,600",
    onHoldLabel: "₦166,500",
    availableLabel: "₦75,600",
    payoutAccount: "GTBank **** 4821",
  },
  reviews: [
    {
      id: "r1",
      author: "Kemi Ojo",
      rating: "5.0",
      dateLabel: "Sep 2026",
      body: "Emeka looked after my dad for 3 days while we travelled. Calm, kind and sent updates every evening.",
    },
    {
      id: "r2",
      author: "Chidi Okafor",
      rating: "5.0",
      dateLabel: "Sep 2026",
      body: "Always on time and so patient with my mum. We’ll book him again.",
    },
  ],
  activeBookingCode: "#CV-2041",
};

export function getAdminCaregiverProfile(
  id: string,
): AdminCaregiverProfile | undefined {
  if (id === emekaProfile.id) return structuredClone(emekaProfile);
  const listItem = adminCaregiverList.find((item) => item.id === id);
  if (!listItem) return undefined;
  const profile = structuredClone(emekaProfile);
  const firstName = listItem.name.split(" ")[0] ?? listItem.name;
  return {
    ...profile,
    id: listItem.id,
    name: listItem.name,
    firstName,
    fullName: listItem.name,
    initials: listItem.initials,
    status: listItem.status,
    statusLabel: caregiverStatusStyles[listItem.status].label,
    careType: listItem.careType,
    arrangements: listItem.arrangements.split(", ").filter(Boolean),
    earnings: {
      ...profile.earnings,
      totalEarnedLabel: listItem.totalEarnedLabel,
    },
  };
}
