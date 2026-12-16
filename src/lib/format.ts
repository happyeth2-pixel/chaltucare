import type { AppointmentStatus, ConsultType, PaymentStatus } from "./types";

export const TIME_ZONE = "Africa/Addis_Ababa";

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" })
    .format(new Date(iso));
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" })
    .format(new Date(iso));
}

export function formatBirr(amount: number) {
  return `${amount.toLocaleString("en-US")} Birr`;
}

export const CONSULT_LABEL: Record<ConsultType, string> = {
  chat: "Chat", audio: "Voice call", video: "Video call",
};

export const APPOINTMENT_STATUS: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  awaiting_payment: { label: "Waiting for payment", tone: "amber" },
  payment_review:   { label: "Payment being checked", tone: "blue" },
  confirmed:        { label: "Confirmed", tone: "green" },
  completed:        { label: "Completed", tone: "gray" },
  cancelled:        { label: "Cancelled", tone: "red" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  pending:      { label: "Not paid yet", tone: "amber" },
  under_review: { label: "Under review", tone: "blue" },
  approved:     { label: "Approved", tone: "green" },
  rejected:     { label: "Rejected", tone: "red" },
  refunded:     { label: "Refunded", tone: "gray" },
};

export type Tone = "amber" | "blue" | "green" | "gray" | "red";

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Turn a Supabase/Postgres error into a sentence safe to show users. */
export function friendlyError(message: string | undefined) {
  if (!message) return "Something went wrong. Please try again.";
  if (/permission denied|row-level security|violates/i.test(message)) return "You are not allowed to do that.";
  return message;
}

/** ISO timestamp `days` days ago (kept out of components so render stays pure). */
export function isoDaysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
}

/** Unpaid bookings hold their slot for 60 minutes (mirrors slot_is_held() in the database). */
export function isHoldExpired(status: string, createdAt: string) {
  return status === "awaiting_payment" && Date.now() - new Date(createdAt).getTime() > 60 * 60 * 1000;
}
