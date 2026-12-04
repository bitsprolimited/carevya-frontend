import type { DeclineRequestReason } from "@/features/caregiver-dashboard/services/caregiver-requests-service";

export const CAREGIVER_REQUEST_DECLINE_REASONS: Array<{
  label: string;
  reason: DeclineRequestReason;
}> = [
  { label: "Pricing is too low", reason: "pricing_too_low" },
  { label: "Cannot confirm care details", reason: "cannot_confirm_care" },
  { label: "Safety or wellbeing concern", reason: "safety_wellbeing" },
  { label: "Disagreement about price", reason: "price_disagreement" },
  { label: "Payment or payout issue", reason: "payment_payout" },
  { label: "Something else", reason: "other" },
];

export function declineReasonFromLabel(label: string): DeclineRequestReason {
  return (
    CAREGIVER_REQUEST_DECLINE_REASONS.find((item) => item.label === label)
      ?.reason ?? "other"
  );
}