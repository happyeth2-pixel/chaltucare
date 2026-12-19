import type { AppointmentStatus, PaymentStatus } from "./types";
import { INTL_LOCALE, fmt, type Locale } from "./i18n/config";
import type { Dict } from "./i18n/dict/en";

export const TIME_ZONE = "Africa/Addis_Ababa";

// Dates are always Ethiopia time on a 24-hour clock (no AM/PM confusion between languages).
export function formatDateTime(iso: string, locale: Locale = "en") {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: TIME_ZONE, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(new Date(iso));
}

export function formatDate(iso: string, locale: Locale = "en") {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" })
    .format(new Date(iso));
}

/** Time only, e.g. 14:05 — identical in every language, so safe in client components. */
export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(new Date(iso));
}

/** English Birr text, for metadata and other places without a dictionary. */
export function formatBirr(amount: number) {
  return `${amount.toLocaleString("en-US")} Birr`;
}

export function birrText(amount: number, t: Dict) {
  return fmt(t.money.birr, { n: amount.toLocaleString("en-US") });
}

/** Dollar amount for a Birr price, rounded to cents; null when no rate is set. */
export function usdValue(birr: number, rate: number | null) {
  if (!rate || rate <= 0) return null;
  return Math.round((birr / rate) * 100) / 100;
}

export function usdText(birr: number, rate: number | null, t: Dict) {
  const v = usdValue(birr, rate);
  if (v == null) return null;
  return fmt(t.money.usd, { n: v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
}

export type Tone = "amber" | "blue" | "green" | "gray" | "red";

export const APPOINTMENT_TONE: Record<AppointmentStatus, Tone> = {
  awaiting_payment: "amber", payment_review: "blue", confirmed: "green", completed: "gray", cancelled: "red",
};

export const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  pending: "amber", under_review: "blue", approved: "green", rejected: "red", refunded: "gray",
};

export const APPOINTMENT_STATUSES = Object.keys(APPOINTMENT_TONE) as AppointmentStatus[];

/** Turn a Supabase/Postgres error into a sentence safe to show users (translated on screen). */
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
