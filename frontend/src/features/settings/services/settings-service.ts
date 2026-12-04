import { backendFetch } from "@/lib/backend-api";

export type ChannelTogglesDto = {
  inApp: boolean;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
};

export type UpdateAppearanceDto = {
  darkModeAfter8pm?: boolean;
  lightModeAfter8pm?: boolean;
};

export type UpdateNotificationSettingsDto = {
  request_updates?: ChannelTogglesDto;
  booking_updates?: ChannelTogglesDto;
  new_messages?: ChannelTogglesDto;
  carevya_reminders?: ChannelTogglesDto;
  payments_receipts?: ChannelTogglesDto;
  tips_product_news?: ChannelTogglesDto;
  missed_call_alerts?: ChannelTogglesDto;
};

export type UpdatePrivacySettingsDto = {
  shareHealthInfo?: boolean;
  shareDocuments?: boolean;
  shareAddressBeforeBooking?: boolean;
  shareHealthDetailsAfterRequest?: boolean;
};

export type ContactPreferenceMethod =
  | "email"
  | "phone_call"
  | "whatsapp"
  | "sms";

export type UpdateContactPreferencesDto = {
  email?: boolean;
  phoneCalls?: boolean;
  whatsapp?: boolean;
  sms?: boolean;
  preferredMethod?: ContactPreferenceMethod;
};

export type AppearanceSettings = {
  darkModeAfter8pm?: boolean;
  lightModeAfter8pm?: boolean;
  switchAt?: string;
  theme?: "dark" | "light" | null;
  conflict?: boolean;
};

export type PrivacySettings = {
  shareHealthInfo?: boolean;
  shareDocuments?: boolean;
  shareAddressBeforeBooking?: boolean;
  shareHealthDetailsAfterRequest?: boolean;
};

/** GET /settings */
export function getSettings() {
  return backendFetch<{
    notifications?: Record<string, ChannelTogglesDto>;
    privacy?: PrivacySettings;
  }>("/settings");
}

/** GET /settings/appearance */
export function getAppearanceSettings() {
  return backendFetch<{ appearance: AppearanceSettings }>(
    "/settings/appearance",
  );
}

/** PUT /settings/appearance */
export function updateAppearanceSettings(body: UpdateAppearanceDto) {
  return backendFetch<{ appearance?: AppearanceSettings }>(
    "/settings/appearance",
    { method: "PUT", body },
  );
}

/** PUT /settings/notifications */
export function updateNotificationSettings(body: UpdateNotificationSettingsDto) {
  return backendFetch<{
    notifications?: Record<string, ChannelTogglesDto>;
  }>("/settings/notifications", { method: "PUT", body });
}

/** PUT /settings/privacy */
export function updatePrivacySettings(body: UpdatePrivacySettingsDto) {
  return backendFetch<{ privacy?: PrivacySettings }>("/settings/privacy", {
    method: "PUT",
    body,
  });
}

/** GET /profile/contact-preferences */
export function getContactPreferences() {
  return backendFetch<{
    contactPreferences?: {
      email?: boolean;
      phoneCalls?: boolean;
      whatsapp?: boolean;
      sms?: boolean;
    };
    preferredMethod?: ContactPreferenceMethod | null;
    channels?: Array<Record<string, unknown>>;
  }>("/profile/contact-preferences");
}

/** PUT /profile/contact-preferences */
export function updateContactPreferences(body: UpdateContactPreferencesDto) {
  return backendFetch<Record<string, unknown>>("/profile/contact-preferences", {
    method: "PUT",
    body,
  });
}