export type AdminTeamRole = "super_admin" | "admin" | "verification_admin";
export type AdminTeamStatus = "active" | "invited";

export type AdminTeamMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: AdminTeamRole;
  lastActiveLabel: string;
  status: AdminTeamStatus;
  isYou?: boolean;
};

export const adminTeamRoles = [
  { value: "admin", label: "Admin" },
  { value: "verification_admin", label: "Verification admin" },
  { value: "super_admin", label: "Super admin" },
] as const;

export const adminTeamRoleStyles: Record<
  AdminTeamRole,
  { label: string; className: string }
> = {
  super_admin: {
    label: "Super admin",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  admin: {
    label: "Admin",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  verification_admin: {
    label: "Verification admin",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
  },
};

export const adminTeamStatusStyles: Record<
  AdminTeamStatus,
  { label: string; className: string; dot: string }
> = {
  active: {
    label: "Active",
    className: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  invited: {
    label: "Invited",
    className: "text-amber-700",
    dot: "bg-amber-500",
  },
};

export const initialAdminTeamMembers: AdminTeamMember[] = [
  {
    id: "adaeze",
    name: "Adaeze Okafor",
    email: "adaeze@carevya.com",
    initials: "AO",
    role: "super_admin",
    lastActiveLabel: "Today, 10:24 AM",
    status: "active",
    isYou: true,
  },
  {
    id: "chiamaka",
    name: "Chiamaka Okoro",
    email: "chiamaka@carevya.com",
    initials: "CO",
    role: "admin",
    lastActiveLabel: "Today, 9:05 AM",
    status: "active",
  },
  {
    id: "ifeoma",
    name: "Ifeoma N.",
    email: "ifeoma@carevya.com",
    initials: "IN",
    role: "admin",
    lastActiveLabel: "Yesterday",
    status: "active",
  },
  {
    id: "femi",
    name: "Femi Johnson",
    email: "femi@carevya.com",
    initials: "FJ",
    role: "admin",
    lastActiveLabel: "Invite sent 21 Oct",
    status: "invited",
  },
];
