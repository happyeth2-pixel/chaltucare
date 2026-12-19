import type { Availability } from "./types";
import { INTL_LOCALE, type Locale } from "./i18n/config";

// Addis Ababa is UTC+3 all year (no daylight saving), so local ↔ UTC is a fixed offset.
const ADDIS_OFFSET_MS = 3 * 60 * 60 * 1000;

export interface Slot { iso: string; label: string }
export interface SlotDay { key: string; label: string; slots: Slot[] }

function minutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Bookable slots for the next `days` days, grouped by Addis Ababa calendar day.
 * The database re-checks every booking; this only drives the picker.
 */
export function buildSlots(
  windows: Availability[], slotMinutes: number, taken: string[], days = 14, now = new Date(), locale: Locale = "en",
): SlotDay[] {
  const takenSet = new Set(taken.map((t) => new Date(t).getTime()));
  const earliest = now.getTime() + 15 * 60 * 1000;
  const addisNow = new Date(now.getTime() + ADDIS_OFFSET_MS); // fields read with getUTC* are Addis local
  const result: SlotDay[] = [];

  for (let d = 0; d < days; d++) {
    const day = new Date(Date.UTC(addisNow.getUTCFullYear(), addisNow.getUTCMonth(), addisNow.getUTCDate() + d));
    const weekday = day.getUTCDay();
    const slots: Slot[] = [];
    for (const w of windows.filter((w) => w.weekday === weekday).sort((a, b) => a.start_time.localeCompare(b.start_time))) {
      for (let m = minutes(w.start_time); m + slotMinutes <= minutes(w.end_time); m += slotMinutes) {
        const utc = day.getTime() + m * 60 * 1000 - ADDIS_OFFSET_MS;
        if (utc < earliest || takenSet.has(utc)) continue;
        const hh = String(Math.floor(m / 60)).padStart(2, "0");
        const mm = String(m % 60).padStart(2, "0");
        slots.push({ iso: new Date(utc).toISOString(), label: `${hh}:${mm}` });
      }
    }
    if (slots.length) {
      result.push({
        key: day.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat(INTL_LOCALE[locale], { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(day),
        slots,
      });
    }
  }
  return result;
}
