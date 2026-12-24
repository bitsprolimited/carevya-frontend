export type AdminRole = "admin" | "super_admin";

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: AdminRole;
  permissions: string[];
  twoFactorEnabled: boolean;
};

export type PageMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type LooseRecord = Record<string, unknown>;

export type AdminSignInBody = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type DashboardPeriod = "7d" | "30d" | "90d";

export type DashboardOverviewData = {
  period?: DashboardPeriod | string;
  queues?: LooseRecord;
  kpis?: LooseRecord;
  series?: LooseRecord[];
  donut?: LooseRecord;
  recentActivity?: LooseRecord[];
  [key: string]: unknown;
};

export type VerificationSummaryData = {
  counts: {
    all?: number;
    pending?: number;
    overdue?: number;
    needs_info?: number;
    approved?: number;
    rejected?: number;
    [key: string]: number | undefined;
  };
};

export type VerificationsListData = {
  verifications: LooseRecord[];
  meta: PageMeta;
};

export type VerificationDetailData = {
  verification?: LooseRecord;
  applicant?: LooseRecord;
  services?: LooseRecord;
  experience?: LooseRecord;
  availability?: LooseRecord;
  rates?: LooseRecord;
  verificationDocuments?: LooseRecord | LooseRecord[];
  declarations?: LooseRecord;
  references?: LooseRecord[];
  [key: string]: unknown;
};

export type CaregiversListData = {
  caregivers: LooseRecord[];
  meta: PageMeta;
};

export type CaregiverDetailData = {
  caregiver?: LooseRecord;
  services?: LooseRecord;
  rates?: LooseRecord;
  status?: LooseRecord;
  reputation?: LooseRecord;
  counts?: LooseRecord;
  earnings?: LooseRecord;
  qualifications?: LooseRecord[];
  [key: string]: unknown;
};

export type CareseekersListData = {
  careseekers: LooseRecord[];
  meta: PageMeta;
};

export type CareseekerDetailData = {
  careseeker?: LooseRecord;
  onboarding?: LooseRecord;
  counts?: LooseRecord;
  recentBookings?: LooseRecord[];
  recentReports?: LooseRecord[];
  [key: string]: unknown;
};

export type BookingsListData = {
  bookings: LooseRecord[];
  meta: PageMeta;
};

export type BookingDetailData = {
  booking?: LooseRecord;
  people?: LooseRecord;
  money?: LooseRecord;
  timeline?: LooseRecord | LooseRecord[];
  threadId?: string | null;
  reports?: LooseRecord[];
  [key: string]: unknown;
};

export type BookingsSummaryData = {
  counts?: LooseRecord;
  [key: string]: unknown;
};

export type WithdrawalsListData = {
  withdrawals: LooseRecord[];
  meta: PageMeta;
};

export type PaymentsListData = {
  payments: LooseRecord[];
  meta: PageMeta;
};

export type RefundsListData = {
  refunds: LooseRecord[];
  meta: PageMeta;
};

export type TransactionsSummaryData = {
  cards?: LooseRecord;
  currency?: string;
  unit?: string;
  from?: string | null;
  to?: string | null;
  [key: string]: unknown;
};

export type WithdrawalDetailData = {
  withdrawal?: LooseRecord;
  bank?: LooseRecord;
  caregiver?: LooseRecord | null;
  balance?: LooseRecord;
  flags?: LooseRecord;
  [key: string]: unknown;
};

export type ReportsListData = {
  reports: LooseRecord[];
  meta: PageMeta;
};

export type ReportDetailData = {
  report?: LooseRecord;
  reporter?: LooseRecord | null;
  booking?: LooseRecord | null;
  priorReports?: LooseRecord[];
  notes?: LooseRecord[];
  [key: string]: unknown;
};

export type ReportsSummaryData = {
  counts?: LooseRecord;
  [key: string]: unknown;
};

export type SupportConversationsData = {
  items: LooseRecord[];
  pagination?: LooseRecord;
  meta?: LooseRecord;
};

export type SupportSummaryData = {
  all?: number;
  open?: number;
  resolved?: number;
  urgent?: number;
  unreadThreads?: number;
  [key: string]: number | undefined;
};

export type SupportConversationDetailData = {
  conversation?: LooseRecord;
  context?: LooseRecord;
  [key: string]: unknown;
};

export type NotificationsListData = {
  items: LooseRecord[];
  unread?: number;
  tabs?: LooseRecord;
  total?: number;
};

export type AdminSettingsData = {
  settings?: LooseRecord;
  options?: LooseRecord;
  [key: string]: unknown;
};

export type AdminSettingsPatch = {
  commissionPercent?: number;
  minWithdrawalAmount?: number;
  payoutMinBusinessDays?: number;
  payoutMaxBusinessDays?: number;
  verificationSlaHours?: number;
  needsInfoExpiryDays?: number;
  confirmationWindowDays?: number;
  supportChannels?: Array<"in_app" | "email" | "whatsapp" | "phone">;
};

export type TeamListData = {
  team: LooseRecord[];
};

export type InviteAdminBody = {
  email: string;
  role: AdminRole;
};

export type LogsListData = {
  items: LooseRecord[];
  pagination?: LooseRecord;
};

export type LogsSummaryData = {
  all?: number;
  open?: number;
  resolved?: number;
  failed?: number;
  failedLast24h?: number;
  [key: string]: number | undefined;
};

export type LogDetailData = {
  log?: LooseRecord;
  [key: string]: unknown;
};
