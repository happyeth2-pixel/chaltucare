import { Check } from "lucide-react";
import type { AppointmentStatus } from "@/lib/types";

const STEPS = ["Booked", "Paid", "Checked", "Talk"];

/** Where the patient is in the journey, in four plain words. */
export function StatusSteps({ status }: { status: AppointmentStatus }) {
  if (status === "cancelled") return null;
  // index of the step that is "now"
  const now = status === "awaiting_payment" ? 1 : status === "payment_review" ? 2 : status === "confirmed" ? 3 : 4;
  return (
    <ol className="flex items-center" aria-label="Progress">
      {STEPS.map((s, i) => {
        const done = i < now, current = i === now;
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-extrabold ring-4 ring-paper
                ${done ? "bg-sage-600 text-white" : current ? "bg-coral-600 text-white" : "bg-line text-muted"}`}
                aria-current={current ? "step" : undefined}>
                {done ? <Check size={16} strokeWidth={3} /> : i + 1}
              </span>
              <span className={`text-xs font-bold ${current ? "text-coral-600" : done ? "text-sage-700" : "text-muted"}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <span className={`mx-1 mb-5 h-1 flex-1 rounded-full ${i < now ? "bg-sage-400" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
