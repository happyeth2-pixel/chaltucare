"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { saveAvailability } from "@/app/actions/doctor";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import type { Availability } from "@/lib/types";

interface Row { weekday: number; start_time: string; end_time: string }

export function AvailabilityEditor({ initial }: { initial: Availability[] }) {
  const [state, action] = useActionState(saveAvailability, null);
  const [rows, setRows] = useState<Row[]>(
    initial.map((w) => ({ weekday: w.weekday, start_time: w.start_time.slice(0, 5), end_time: w.end_time.slice(0, 5) })),
  );
  const update = (i: number, patch: Partial<Row>) => setRows((r) => r.map((row, j) => (i === j ? { ...row, ...patch } : row)));
  const order = [1, 2, 3, 4, 5, 6, 0]; // Monday first
  const { t } = useI18n();
  const s = t.settings;
  const WEEKDAYS = t.weekdays;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="windows" value={JSON.stringify(rows)} />
      <p className="text-sm text-muted">{s.hoursNote}</p>
      {order.map((day) => {
        const dayRows = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.weekday === day);
        return (
          <div key={day} className="flex flex-col gap-2 border-b border-line pb-3 sm:flex-row sm:items-start">
            <p className="w-28 pt-2.5 font-medium">{WEEKDAYS[day]}</p>
            <div className="flex-1 space-y-2">
              {dayRows.length === 0 && <p className="pt-2.5 text-sm text-muted">{s.closed}</p>}
              {dayRows.map(({ r, i }) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="time" value={r.start_time} onChange={(e) => update(i, { start_time: e.target.value })} className="input w-32 min-w-0 shrink" aria-label={fmt(s.start, { day: WEEKDAYS[day] })} />
                  <span>–</span>
                  <input type="time" value={r.end_time} onChange={(e) => update(i, { end_time: e.target.value })} className="input w-32 min-w-0 shrink" aria-label={fmt(s.end, { day: WEEKDAYS[day] })} />
                  <button type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} aria-label={t.common.remove} title={t.common.remove} className="grid size-11 shrink-0 place-items-center rounded-lg text-red-700 hover:bg-red-50"><Trash2 size={20} aria-hidden /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setRows((rs) => [...rs, { weekday: day, start_time: "09:00", end_time: "17:00" }])}
              className="self-start rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">{s.addHours}</button>
          </div>
        );
      })}
      <FormMessage state={state} />
      <SubmitButton>{s.saveHours}</SubmitButton>
    </form>
  );
}
