export type CaregiverNotificationType =
  | "new_request"
  | "payment"
  | "reminder"
  | "withdrawal"
  | "message";

export type CaregiverNotification = {
  id: string;
  type: CaregiverNotificationType;
  title: string;
  body: string;
  timeLabel: string;
  unread: boolean;
  href: string;
  /** ISO timestamp used for sorting; optional for local-only items. */
  createdAt?: string;
};
