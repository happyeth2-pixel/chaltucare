import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, usdText } from "@/lib/format";
import { getI18n, getUsdRate } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { EmptyState } from "@/components/ui/EmptyState";
import { Money } from "@/components/ui/Money";
import { MethodLogo } from "./MethodLogo";
import { ReviewActions } from "./ReviewActions";
import type { Appointment, Payment } from "@/lib/types";

type Row = Payment & {
  method: { name: string; account_number: string; logo_path?: string | null; currency?: "ETB" | "USD" } | null;
  appointment: Appointment & { patient: { full_name: string; phone: string | null } | null; doctor: { full_name: string } | null };
};

/** Payments waiting for review. `doctorId` limits it to one doctor's appointments. */
export async function ReviewQueue({ doctorId }: { doctorId?: string }) {
  const supabase = await createClient();
  const [{ t, locale }, rate] = await Promise.all([getI18n(), getUsdRate()]);
  const a = t.admin;
  let query = supabase.from("payments")
    .select(`*, method:payment_methods(*),
      appointment:appointments!inner(*, patient:profiles!appointments_patient_id_fkey(full_name, phone), doctor:profiles!appointments_doctor_id_fkey(full_name))`)
    .eq("status", "under_review")
    .order("submitted_at", { ascending: true });
  if (doctorId) query = query.eq("appointment.doctor_id", doctorId);
  const { data } = await query;
  const rows = (data ?? []) as Row[];

  const paths = rows.map((r) => r.receipt_path).filter((p): p is string => !!p);
  const { data: signed } = paths.length
    ? await supabase.storage.from("receipts").createSignedUrls(paths, 600)
    : { data: [] };
  const urlFor = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  if (!rows.length) return <EmptyState title={a.noPayments}>{a.noPaymentsHint}</EmptyState>;

  return (
    <ul className="space-y-4">
      {rows.map((r) => {
        const url = r.receipt_path ? urlFor.get(r.receipt_path) : undefined;
        const usd = r.method?.currency === "USD" ? usdText(r.amount, rate, t) : null;
        return (
          <li key={r.id} className="card grid gap-5 md:grid-cols-[220px_1fr]">
            <div>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" title={a.openFull}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={a.receipt} className="max-h-80 w-full rounded-xl border border-line object-contain" />
                </a>
              ) : <p className="text-sm text-muted">{a.noReceipt}</p>}
            </div>
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Money birr={r.amount} className="text-2xl font-extrabold" />
                <p className="text-sm text-muted">{r.submitted_at ? fmt(a.sent, { date: formatDateTime(r.submitted_at, locale) }) : ""}</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">{a.method}</dt>
                <dd className="flex items-center gap-2 font-medium">
                  {r.method && <MethodLogo name={r.method.name} logoPath={r.method.logo_path} size={28} />}
                  {r.method?.name} ({r.method?.account_number})
                </dd>
                <dt className="text-muted">{a.txid}</dt><dd className="font-mono font-semibold">{r.transaction_ref ?? <span className="font-sans font-normal text-muted">{a.txidMissing}</span>}</dd>
                <dt className="text-muted">{t.common.patient}</dt><dd>{r.appointment.patient?.full_name} · {r.appointment.patient?.phone}</dd>
                <dt className="text-muted">{t.common.doctor}</dt><dd>{fmt(t.common.dr, { name: r.appointment.doctor?.full_name ?? "" })}</dd>
                <dt className="text-muted">{a.consultation}</dt>
                <dd><Link href={`/appointments/${r.appointment_id}`} className="text-brand-700 hover:underline">
                  {t.consult[r.appointment.consult_type]} · {formatDateTime(r.appointment.scheduled_at, locale)}</Link></dd>
              </dl>
              {usd && <p className="alert-ok font-bold">{fmt(a.expectUsd, { usd })}</p>}
              <p className="alert-info">{a.checkFirst}</p>
              <ReviewActions appointmentId={r.appointment_id} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
