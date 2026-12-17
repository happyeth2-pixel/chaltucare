"use client";

import { useActionState, useState } from "react";
import { bookAppointment } from "@/app/actions/appointments";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { formatBirr } from "@/lib/format";
import type { SlotDay } from "@/lib/slots";
import type { ConsultType } from "@/lib/types";
import { ConsultIcon } from "@/components/ui/ConsultIcon";

export interface BookingOption { type: ConsultType; label: string; icon: ConsultType; price: number }

export function BookingForm({ doctorId, options, days }: { doctorId: string; options: BookingOption[]; days: SlotDay[] }) {
  const [state, action] = useActionState(bookAppointment, null);
  const [type, setType] = useState<ConsultType | "">(options.length === 1 ? options[0].type : "");
  const [dayKey, setDayKey] = useState(days[0]?.key ?? "");
  const [slot, setSlot] = useState("");
  const day = days.find((d) => d.key === dayKey);

  if (!days.length) {
    return <p className="alert-info">This doctor has no open times in the next two weeks. Please check again later or choose another doctor.</p>;
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="doctor_id" value={doctorId} />
      <input type="hidden" name="consult_type" value={type} />
      <input type="hidden" name="scheduled_at" value={slot} />

      <fieldset>
        <legend className="label text-base">1. How do you want to talk?</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {options.map((o) => (
            <button key={o.type} type="button" onClick={() => setType(o.type)} aria-pressed={type === o.type}
              className={`min-w-0 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] sm:p-4 ${type === o.type ? "border-coral-600 bg-coral-50" : "border-line bg-paper"}`}>
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ${type === o.type ? "bg-coral-600 text-white" : "bg-coral-50 text-coral-600"}`}><ConsultIcon type={o.icon} size={22} /></span>
              <span className="mt-2 block text-[15px] leading-tight font-extrabold sm:text-[17px]">{o.label}</span>
              <span className="text-sm text-muted">{formatBirr(o.price)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label text-base">2. Pick a day</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {days.map((d) => (
            <button key={d.key} type="button" onClick={() => { setDayKey(d.key); setSlot(""); }} aria-pressed={d.key === dayKey}
              className={`shrink-0 rounded-2xl border-2 px-4 py-3 text-[15px] font-bold ${d.key === dayKey ? "border-plum-700 bg-plum-700 text-white" : "border-line bg-paper"}`}>
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label text-base">3. Pick a time <span className="font-normal text-muted">(Ethiopia time)</span></legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {day?.slots.map((s) => (
            <button key={s.iso} type="button" onClick={() => setSlot(s.iso)} aria-pressed={slot === s.iso}
              className={`rounded-2xl border-2 py-3 text-[16px] font-bold active:scale-95 ${slot === s.iso ? "border-coral-600 bg-coral-600 text-white" : "border-line bg-paper"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="reason" className="label text-base">4. What would you like help with? <span className="font-normal text-muted">(optional)</span></label>
        <textarea id="reason" name="reason" rows={3} maxLength={1000} className="input" placeholder="For example: cough for 3 days, fever at night" />
        <p className="hint">Only the doctor can read this.</p>
      </div>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary btn-lg w-full" pendingText="Booking…">
        {type && slot ? `Book for ${formatBirr(options.find((o) => o.type === type)!.price)}` : "Book consultation"}
      </SubmitButton>
      <p className="text-center text-sm text-muted">Your time is held for 60 minutes while you pay.</p>
    </form>
  );
}
