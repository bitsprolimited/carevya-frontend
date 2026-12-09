export type VerificationListStatus = "pending" | "approved" | "rejected";

export type VerificationDocStatus = "verified" | "needs_review";

export type VerificationCheckStatus =
  | "verified"
  | "in_review"
  | "clear"
  | "confirmed"
  | "checked";

export type ReferenceStatus = "confirmed" | "not_reached";

export type VerificationListItem = {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarUrl?: string | null;
  careType: string;
  arrangement: string;
  checksDone: number;
  checksTotal: number;
  checksNote: string;
  area: string;
  status: VerificationListStatus;
  appliedAt: string;
};

export type VerificationDocument = {
  id: string;
  title: string;
  fileName: string;
  sizeLabel: string;
  uploadedLabel: string;
  status: VerificationDocStatus;
  kind: "identity" | "address" | "training";
  previewTitle: string;
  previewLines: string[];
  comparison: Array<{
    field: string;
    onApplication: string;
    onDocument: string;
  }>;
  checklist: Array<{ id: string; label: string; checked: boolean }>;
};

export type VerificationReference = {
  id: string;
  index: number;
  name: string;
  role: string;
  phone: string;
  relationship: string;
  status: ReferenceStatus;
};

export type VerificationCheck = {
  id: string;
  label: string;
  status: VerificationCheckStatus;
  statusLabel: string;
  note?: string;
};

export type VerificationDetail = {
  id: string;
  name: string;
  firstName: string;
  email: string;
  initials: string;
  avatarUrl?: string | null;
  status: VerificationListStatus;
  statusLabel: string;
  appliedLabel: string;
  specializations: string[];
  skills: string[];
  arrangements: string[];
  languages: string[];
  experience: string;
  gender: string;
  phone: string;
  primaryCareSetting: string;
  areas: string[];
  travelLabel: string;
  availability: string;
  ratesLabel: string;
  about: string;
  adminNote: string;
  documents: VerificationDocument[];
  references: VerificationReference[];
  checks: VerificationCheck[];
};

export const verificationCareTypeFilters = [
  { value: "all", label: "All care types" },
  { value: "non_clinical", label: "Non-clinical care" },
  { value: "clinical", label: "Clinical care" },
  { value: "personal", label: "Personal / specialized" },
] as const;

export const verificationPeriodFilters = [
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "this_year", label: "This year" },
] as const;

export const reuploadMissingOptions = [
  { id: "valid_id", label: "Valid ID" },
  { id: "selfie_id", label: "Selfie holding ID" },
  { id: "proof_of_address", label: "Proof of address" },
  { id: "reference_details", label: "Reference details" },
  { id: "training", label: "Training certificates" },
  { id: "other", label: "Other" },
] as const;

export const rejectReasonOptions = [
  "Documents could not be verified.",
  "Background check failed.",
  "References could not be confirmed.",
  "Incomplete application.",
  "Other",
] as const;

export const referenceReachOptions = [
  "Phone call",
  "WhatsApp",
  "Email",
  "In person",
] as const;

export const verificationApplicants: VerificationListItem[] = [
  {
    id: "zainab-musa",
    name: "Zainab Musa",
    email: "zainab.musa@email.com",
    initials: "ZM",
    careType: "Non-clinical care",
    arrangement: "Live-in",
    checksDone: 4,
    checksTotal: 5,
    checksNote: "References 1 of 2",
    area: "Surulere",
    status: "pending",
    appliedAt: "2026-10-19",
  },
  {
    id: "emeka-okafor",
    name: "Emeka Okafor",
    email: "emeka.o@email.com",
    initials: "EO",
    careType: "Clinical care",
    arrangement: "Overnight",
    checksDone: 5,
    checksTotal: 5,
    checksNote: "All checks passed",
    area: "Ikeja",
    status: "approved",
    appliedAt: "2026-10-12",
  },
  {
    id: "amaka-eze",
    name: "Amaka Eze",
    email: "amaka.eze@email.com",
    initials: "AE",
    careType: "Non-clinical care",
    arrangement: "Part-time",
    checksDone: 3,
    checksTotal: 5,
    checksNote: "Proof of address pending",
    area: "Lekki",
    status: "pending",
    appliedAt: "2026-10-21",
  },
  {
    id: "ibrahim-bello",
    name: "Ibrahim Bello",
    email: "ibrahim.b@email.com",
    initials: "IB",
    careType: "Personal / specialized",
    arrangement: "Full day",
    checksDone: 2,
    checksTotal: 5,
    checksNote: "Background check failed",
    area: "Yaba",
    status: "rejected",
    appliedAt: "2026-10-08",
  },
  {
    id: "chioma-nwosu",
    name: "Chioma Nwosu",
    email: "chioma.n@email.com",
    initials: "CN",
    careType: "Non-clinical care",
    arrangement: "Live-in",
    checksDone: 5,
    checksTotal: 5,
    checksNote: "All checks passed",
    area: "Victoria Island",
    status: "approved",
    appliedAt: "2026-10-05",
  },
  {
    id: "tunde-adebayo",
    name: "Tunde Adebayo",
    email: "tunde.a@email.com",
    initials: "TA",
    careType: "Clinical care",
    arrangement: "Overnight",
    checksDone: 4,
    checksTotal: 5,
    checksNote: "Training certificate pending",
    area: "Ikeja",
    status: "pending",
    appliedAt: "2026-10-22",
  },
  {
    id: "halima-yusuf",
    name: "Halima Yusuf",
    email: "halima.y@email.com",
    initials: "HY",
    careType: "Non-clinical care",
    arrangement: "Part-time",
    checksDone: 3,
    checksTotal: 5,
    checksNote: "References 0 of 2",
    area: "Surulere",
    status: "pending",
    appliedAt: "2026-10-18",
  },
];

export const zainabVerificationDetail: VerificationDetail = {
  id: "zainab-musa",
  name: "Zainab Musa",
  firstName: "Zainab",
  email: "zainab.musa@email.com",
  initials: "ZM",
  status: "pending",
  statusLabel: "Pending review",
  appliedLabel: "Applied Mon 19 Oct 2026.",
  specializations: ["Elderly care", "Companionship", "Dementia care"],
  skills: [
    "Bathing & grooming",
    "Mobility assistance",
    "Meal preparation",
    "Medication reminders",
    "Active listening",
  ],
  arrangements: ["Live-in", "Full day", "Overnight"],
  languages: ["English", "Hausa", "Yoruba"],
  experience: "3 to 5 years",
  gender: "Female",
  phone: "+234 802 55 0191",
  primaryCareSetting: "Home care",
  areas: ["Surulere", "Yaba", "Ebute Metta"],
  travelLabel: "Areas (up to 10 km)",
  availability: "Full time, available to start immediately",
  ratesLabel: "Day shift ₦15,000; Live-in monthly ₦240,000",
  about:
    "I have spent the last four years supporting older adults with daily living, companionship and light clinical routines. Families trust me to stay calm, keep clear notes and treat every home with respect.",
  adminNote:
    "Called referee 2 on 21 Oct, no answer. Try again before approving.",
  documents: [
    {
      id: "doc-nin",
      title: "Identity (NIN)",
      fileName: "NIN-slip-Zainab-Musa.pdf",
      sizeLabel: "820 KB",
      uploadedLabel: "uploaded 19 Oct",
      status: "verified",
      kind: "identity",
      previewTitle: "NATIONAL IDENTITY NUMBER SLIP",
      previewLines: [
        "Name: Zainab Musa",
        "NIN: 1234 5678 9012",
        "Date of birth: 12 Aug 1981",
        "Address: Surulere, Lagos",
      ],
      comparison: [
        {
          field: "Name",
          onApplication: "Zainab Musa",
          onDocument: "Zainab Musa",
        },
        {
          field: "NIN",
          onApplication: "Provided",
          onDocument: "1234 5678 9012",
        },
        {
          field: "Date of birth",
          onApplication: "12 Aug 1981",
          onDocument: "12 Aug 1981",
        },
      ],
      checklist: [
        { id: "name", label: "Name matches the application", checked: true },
        { id: "photo", label: "Photo is clear and matches selfie", checked: true },
        { id: "valid", label: "Document looks valid and unedited", checked: true },
        { id: "complete", label: "All required fields are visible", checked: true },
      ],
    },
    {
      id: "doc-address",
      title: "Proof of address",
      fileName: "Utility-bill-Oct-2026.jpg",
      sizeLabel: "1.4 MB",
      uploadedLabel: "uploaded 19 Oct",
      status: "needs_review",
      kind: "address",
      previewTitle: "ELECTRICITY BILL",
      previewLines: [
        "Name: Zainab Musa",
        "Address: 14 Bode Thomas Street, Surulere, Lagos",
        "Bill date: 2 Oct 2026",
        "Account: 004421890",
      ],
      comparison: [
        {
          field: "Name",
          onApplication: "Zainab Musa",
          onDocument: "Zainab Musa",
        },
        {
          field: "Area",
          onApplication: "Surulere, Lagos",
          onDocument: "Surulere, Lagos",
        },
        {
          field: "Date",
          onApplication: "Within 3 months",
          onDocument: "Bill date 2 Oct 2026",
        },
      ],
      checklist: [
        { id: "name", label: "Name matches the application", checked: true },
        {
          id: "area",
          label: "Address is in her service area",
          checked: true,
        },
        {
          id: "dated",
          label: "Dated within the last 3 months",
          checked: true,
        },
        {
          id: "clear",
          label: "Clear, complete and not edited",
          checked: false,
        },
      ],
    },
    {
      id: "doc-training",
      title: "Training certificates",
      fileName: "First-aid-and-CPR.pdf",
      sizeLabel: "1.1 MB",
      uploadedLabel: "uploaded 19 Oct",
      status: "verified",
      kind: "training",
      previewTitle: "FIRST AID & CPR CERTIFICATE",
      previewLines: [
        "Awarded to: Zainab Musa",
        "Course: First Aid and CPR",
        "Issued: March 2025",
        "Provider: Red Cross Nigeria",
      ],
      comparison: [
        {
          field: "Name",
          onApplication: "Zainab Musa",
          onDocument: "Zainab Musa",
        },
        {
          field: "Course",
          onApplication: "First aid / CPR",
          onDocument: "First Aid and CPR",
        },
        {
          field: "Issued",
          onApplication: "Within 3 years",
          onDocument: "March 2025",
        },
      ],
      checklist: [
        { id: "name", label: "Name matches the application", checked: true },
        { id: "course", label: "Relevant care training", checked: true },
        { id: "recent", label: "Issued within an acceptable window", checked: true },
        { id: "clear", label: "Clear, complete and not edited", checked: true },
      ],
    },
  ],
  references: [
    {
      id: "ref-1",
      index: 1,
      name: "Mrs Adefunke Adebayo",
      role: "Family employer",
      phone: "+234 803 221 4490",
      relationship: "Former employer",
      status: "confirmed",
    },
    {
      id: "ref-2",
      index: 2,
      name: "Mr Ibrahim Lawal",
      role: "Former employer",
      phone: "+234 809 114 7721",
      relationship: "Former employer",
      status: "not_reached",
    },
  ],
  checks: [
    {
      id: "identity",
      label: "Identity (NIN)",
      status: "verified",
      statusLabel: "Verified",
    },
    {
      id: "background",
      label: "Background Check",
      status: "verified",
      statusLabel: "Verified",
    },
    {
      id: "address",
      label: "Proof of Address",
      status: "in_review",
      statusLabel: "In Review",
    },
    {
      id: "references",
      label: "References",
      status: "in_review",
      statusLabel: "In Review",
      note: "1 of 2 confirmed",
    },
    {
      id: "training",
      label: "Training Certificates",
      status: "verified",
      statusLabel: "Verified",
    },
  ],
};

export function getVerificationDetail(
  id: string,
): VerificationDetail | undefined {
  if (id === zainabVerificationDetail.id) {
    return structuredClone(zainabVerificationDetail);
  }
  const listItem = verificationApplicants.find((item) => item.id === id);
  if (!listItem) return undefined;

  const base = structuredClone(zainabVerificationDetail);
  return {
    ...base,
    id: listItem.id,
    name: listItem.name,
    firstName: listItem.name.split(" ")[0] ?? listItem.name,
    email: listItem.email,
    initials: listItem.initials,
    status: listItem.status,
    statusLabel:
      listItem.status === "approved"
        ? "Approved"
        : listItem.status === "rejected"
          ? "Rejected"
          : "Pending review",
    areas: [listItem.area],
    arrangements: [listItem.arrangement],
  };
}

export const listStatusStyles: Record<
  VerificationListStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-danger",
  },
};

export const docStatusStyles: Record<
  VerificationDocStatus,
  { label: string; className: string; dot: string }
> = {
  verified: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  needs_review: {
    label: "Needs review",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
};

export const checkStatusStyles: Record<
  VerificationCheckStatus,
  { className: string; dot: string }
> = {
  verified: {
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  clear: {
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  confirmed: {
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  checked: {
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  in_review: {
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
};
