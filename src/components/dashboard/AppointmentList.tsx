import Link from "next/link";
import { APPOINTMENT_TONE, formatDateTime, isHoldExpired } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Appointment } from "@/lib/types";
import { ConsultIcon } from "@/components/ui/ConsultIcon";
import { ChevronRight } from "lucide-react";

export type AppointmentRow = Appointment & {
  doctor?: { full_name: string } | null;
  patient?: { full_name: string } | null;
};

const TYPE_TONE: Record<string, string> = {
  chat: "bg-coral-50 text-coral-600",
  audio: "bg-sage-50 text-sage-700",
  video: "bg-plum-50 text-plum-700",
};

export async function AppointmentList({
  items, show, empty, emptyHint,
}: { items: AppointmentRow[]; show: "doctor" | "patient" | "both"; empty: string; emptyHint?: React.ReactNode }) {
  if (!items.length) return <EmptyState title={empty}>{emptyHint}</EmptyState>;
  const { t, locale } = await getI18n();
  const dr = (name?: string | null) => fmt(t.common.dr, { name: name ?? "" });
  return (
    <ul className="list-in divide-y divide-line overflow-hidden rounded-3xl border border-line bg-paper">
      {items.map((a, i) => {
        const expired = isHoldExpired(a.status, a.created_at);
        const who = show === "doctor" ? dr(a.doctor?.full_name)
          : show === "patient" ? a.patient?.full_name ?? ""
          : `${a.patient?.full_name ?? ""} → ${dr(a.doctor?.full_name)}`;
        return (
          <li key={a.id} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
            <Link href={`/appointments/${a.id}`} className="group flex items-center gap-3 p-4 transition-colors hover:bg-plum-50/50 active:bg-canvas sm:gap-4">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${TYPE_TONE[a.consult_type]}`}><ConsultIcon type={a.consult_type} size={22} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-extrabold">{who}</p>
                <p className="text-sm text-muted">{t.consult[a.consult_type]} · {formatDateTime(a.scheduled_at, locale)}</p>
              </div>
              <span className="flex flex-col items-end gap-1"><Badge tone={expired ? "red" : APPOINTMENT_TONE[a.status]}>{expired ? t.apptStatus.expired : t.apptStatus[a.status]}</Badge></span>
              <ChevronRight size={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
