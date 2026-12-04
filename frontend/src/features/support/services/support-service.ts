import { backendFetch } from "@/lib/backend-api";

export type SupportFaqAudience = "caregiver";

export type SupportFaqItem = {
  id: string;
  question?: string;
  answer?: string;
};

/** GET /support/faq */
export function getSupportFaq(query?: { audience?: SupportFaqAudience }) {
  return backendFetch<{
    audience?: string;
    faqs: SupportFaqItem[];
  }>("/support/faq", { query });
}

/** GET /support/contact */
export function getSupportContact() {
  return backendFetch<{
    chat?: Record<string, unknown>;
    phone?: Record<string, unknown>;
    email?: Record<string, unknown>;
    hours?: Record<string, unknown>;
  }>("/support/contact");
}