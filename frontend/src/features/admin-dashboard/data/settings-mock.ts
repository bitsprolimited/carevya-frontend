export type AdminSettingsState = {
  commission: string;
  confirmationWindow: string;
  requestResponseWindow: string;
  minimumBookingNotice: string;
  withdrawalFee: string;
  payoutTime: string;
  holdNameMismatches: boolean;
  approveEveryWithdrawal: boolean;
  serviceAreas: string[];
  urgentReportResponse: string;
  onCallSafetyLead: string;
  emailUrgentReports: boolean;
  emailOverdueVerifications: boolean;
  emailFlaggedWithdrawals: boolean;
  emailWeeklySummary: boolean;
};

export const commissionOptions = ["5%", "8%", "10%", "12%", "15%"] as const;
export const confirmationWindowOptions = [
  "1 day",
  "2 days",
  "3 days",
  "5 days",
  "7 days",
] as const;
export const requestResponseWindowOptions = [
  "6 hrs",
  "12 hrs",
  "24 hrs",
  "48 hrs",
] as const;
export const minimumBookingNoticeOptions = [
  "2 hrs",
  "4 hrs",
  "6 hrs",
  "12 hrs",
  "24 hrs",
] as const;
export const withdrawalFeeOptions = [
  "Free",
  "₦100",
  "₦200",
  "1%",
] as const;
export const payoutTimeOptions = ["Same day", "24 hrs", "48 hrs"] as const;
export const urgentReportResponseOptions = [
  "30 min",
  "1 hr",
  "2 hrs",
  "4 hrs",
] as const;
export const onCallSafetyLeadOptions = [
  "Chiamaka",
  "Adaeze",
  "Ifeoma",
  "Femi",
] as const;

export const defaultAdminSettings: AdminSettingsState = {
  commission: "10%",
  confirmationWindow: "3 days",
  requestResponseWindow: "24 hrs",
  minimumBookingNotice: "4 hrs",
  withdrawalFee: "Free",
  payoutTime: "24 hrs",
  holdNameMismatches: true,
  approveEveryWithdrawal: true,
  serviceAreas: [
    "Yaba",
    "Surulere",
    "Ikeja",
    "Lekki",
    "Ebute Metta",
    "Akoka",
  ],
  urgentReportResponse: "1 hr",
  onCallSafetyLead: "Chiamaka",
  emailUrgentReports: true,
  emailOverdueVerifications: true,
  emailFlaggedWithdrawals: true,
  emailWeeklySummary: false,
};

export const settingsLastChangedLabel =
  "Last changed by Adaeze Okafor on 14 Oct, 4:10 PM";
