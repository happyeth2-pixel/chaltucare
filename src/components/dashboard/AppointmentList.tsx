import Link from "next/link";
import { APPOINTMENT_STATUS, CONSULT_LABEL, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Appointment } from "@/lib/types";

export type AppointmentRow = Appointment & {
  doctor?: { full_name: string } | null;
  patient?: { full_name: string } | null;
};

const ICON = { chat: "💬", audio: "📞", video: "🎥" } as const;

export function AppointmentList({
  items, show, empty, emptyHint,
}: { items: AppointmentRow[]; show: "doctor" | "patient" | "both"; empty: string; emptyHint?: React.ReactNode }) {
  if (!items.length) return <EmptyState title={empty}>{emptyHint}</EmptyState>;
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {items.map((a) => {
        const s = APPOINTMENT_STATUS[a.status];
        const who = show === "doctor" ? `Dr. ${a.doctor?.full_name ?? ""}`
          : show === "patient" ? a.patient?.full_name ?? ""
          : `${a.patient?.full_name ?? ""} → Dr. ${a.doctor?.full_name ?? ""}`;
        return (
          <li key={a.id}>
            <Link href={`/appointments/${a.id}`} className="flex items-center gap-4 p-4 hover:bg-canvas">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-xl" aria-hidden>{ICON[a.consult_type]}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{who}</p>
                <p className="text-sm text-muted">{CONSULT_LABEL[a.consult_type]} · {formatDateTime(a.scheduled_at)}</p>
              </div>
              <Badge tone={s.tone}>{s.label}</Badge>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
