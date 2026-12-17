import type { IssueReportCategory } from "@/features/issue-reports/services/issue-reports-service";

export const CAREGIVER_BOOKING_ISSUE_OPTIONS = [
  "Last-minute cancellation",
  "Careseeker didn't confirm care",
  "Safety or wellbeing concern",
  "Disagreement about the agreed price",
  "Payment or payout issue",
  "Something else",
] as const;

const ISSUE_LABEL_TO_API: Record<string, IssueReportCategory> = {
  "Last-minute cancellation": "other",
  "Careseeker didn't confirm care": "other",
  "Safety or wellbeing concern": "safety_concern",
  "Disagreement about the agreed price": "price_disagreement",
  "Payment or payout issue": "other",
  "Something else": "other",
};

export function issueCategoryFromLabel(
  label: string,
  value?: string,
): IssueReportCategory {
  if (value) return value;
  return ISSUE_LABEL_TO_API[label] ?? "other";
}