import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CONSULT_LABEL, formatBirr, formatDateTime } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewActions } from "./ReviewActions";
import type { Appointment, Payment } from "@/lib/types";

type Row = Payment & {
  method: { name: string; account_number: string } | null;
  appointment: Appointment & { patient: { full_name: string; phone: string | null } | null; doctor: { full_name: string } | null };
};

/** Payments waiting for review. `doctorId` limits it to one doctor's appointments. */
export async function ReviewQueue({ doctorId }: { doctorId?: string }) {
  const supabase = await createClient();
  let query = supabase.from("payments")
    .select(`*, method:payment_methods(name, account_number),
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

  if (!rows.length) return <EmptyState title="No payments to check">New payments will appear here.</EmptyState>;

  return (
    <ul className="space-y-4">
      {rows.map((r) => {
        const url = r.receipt_path ? urlFor.get(r.receipt_path) : undefined;
        return (
          <li key={r.id} className="card grid gap-5 md:grid-cols-[220px_1fr]">
            <div>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" title="Open full size">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="Payment receipt" className="max-h-80 w-full rounded-xl border border-line object-contain" />
                </a>
              ) : <p className="text-sm text-muted">Receipt not available</p>}
            </div>
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-2xl font-extrabold">{formatBirr(r.amount)}</p>
                <p className="text-sm text-muted">Sent {r.submitted_at ? formatDateTime(r.submitted_at) : ""}</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">Method</dt><dd className="font-medium">{r.method?.name} ({r.method?.account_number})</dd>
                <dt className="text-muted">Transaction ID</dt><dd className="font-mono font-semibold">{r.transaction_ref ?? <span className="font-sans font-normal text-muted">Not given — check the screenshot</span>}</dd>
                <dt className="text-muted">Patient</dt><dd>{r.appointment.patient?.full_name} · {r.appointment.patient?.phone}</dd>
                <dt className="text-muted">Doctor</dt><dd>Dr. {r.appointment.doctor?.full_name}</dd>
                <dt className="text-muted">Consultation</dt>
                <dd><Link href={`/appointments/${r.appointment_id}`} className="text-brand-700 hover:underline">
                  {CONSULT_LABEL[r.appointment.consult_type]} · {formatDateTime(r.appointment.scheduled_at)}</Link></dd>
              </dl>
              <p className="alert-info">Check that the money arrived in the account (amount, and transaction ID if given) before approving.</p>
              <ReviewActions appointmentId={r.appointment_id} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
