import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isAdmin, requireSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { Money } from "@/components/ui/Money";
import { createClient } from "@/lib/supabase/server";
import { APPOINTMENT_TONE, PAYMENT_TONE, formatDateTime, isHoldExpired } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { StatusSteps } from "@/components/ui/StatusSteps";
import { ConsultIcon } from "@/components/ui/ConsultIcon";
import { ArrowLeft, Hourglass } from "lucide-react";
import { PaymentPanel } from "@/components/payments/PaymentPanel";
import { ChatPanel } from "@/components/consultation/ChatPanel";
import { CallPanel } from "@/components/consultation/CallPanel";
import { CancelButton, CompleteForm, NoteForm, ReviewForm } from "@/components/consultation/SmallForms";
import type { Appointment, Message, Payment, PaymentMethod, Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Consultation" };

export default async function AppointmentPage(props: PageProps<"/appointments/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [session, { t, locale }] = await Promise.all([requireSession(), getI18n()]);
  const k = t.appt;
  const admin = isAdmin(session);
  const dr = (name?: string | null) => fmt(t.common.dr, { name: name ?? "" });
  const supabase = await createClient();

  // RLS returns nothing unless this user is the patient, the doctor, or an admin.
  const { data: appt } = await supabase.from("appointments").select("*").eq("id", id).maybeSingle<Appointment>();
  if (!appt) notFound();

  const isPatient = session.userId === appt.patient_id;
  const isDoctor = session.userId === appt.doctor_id;
  const isParticipant = isPatient || isDoctor;

  const [{ data: payment }, { data: people }, { data: messages }, { data: methods }, { data: notes }, { data: review }] = await Promise.all([
    supabase.from("payments").select("*").eq("appointment_id", id).maybeSingle<Payment>(),
    supabase.from("profiles").select("*").in("id", [appt.patient_id, appt.doctor_id]),
    isParticipant
      ? supabase.from("messages").select("*").eq("appointment_id", id).order("created_at").limit(500)
      : Promise.resolve({ data: [] as Message[] }),
    isPatient && appt.status === "awaiting_payment"
      ? supabase.from("payment_methods").select("*").eq("is_active", true).order("sort_order")
      : Promise.resolve({ data: [] as PaymentMethod[] }),
    isDoctor || admin
      ? supabase.from("doctor_notes").select("id, note, created_at").eq("appointment_id", id).order("created_at")
      : Promise.resolve({ data: [] as { id: number; note: string; created_at: string }[] }),
    isPatient && appt.status === "completed"
      ? supabase.from("reviews").select("id").eq("appointment_id", id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const byId = new Map(((people ?? []) as Profile[]).map((p) => [p.id, p]));
  const patient = byId.get(appt.patient_id);
  const doctor = byId.get(appt.doctor_id);
  const names: Record<string, string> = {
    [appt.patient_id]: patient?.full_name ?? t.common.patient,
    [appt.doctor_id]: dr(doctor?.full_name),
  };
  const holdExpired = isHoldExpired(appt.status, appt.created_at);
  const callable = appt.consult_type !== "chat";

  return (
    <div className="container-page py-4 sm:py-8">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl py-2 text-[15px] font-bold text-plum-700"><ArrowLeft size={18} /> {t.common.back}</Link>

      <div className="mt-2 mb-5 flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-coral-50 text-coral-600"><ConsultIcon type={appt.consult_type} size={24} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl leading-tight font-semibold break-words sm:text-3xl">
            {isDoctor ? patient?.full_name : dr(doctor?.full_name)}
          </h1>
          <p className="mt-0.5 text-[15px] text-muted">
            {t.consult[appt.consult_type]} · {formatDateTime(appt.scheduled_at, locale)} · {fmt(t.common.minutes, { n: appt.duration_minutes })}
          </p>
          <Money birr={appt.price} className="mt-1 text-lg font-extrabold text-ink" />
        </div>
        <Badge tone={holdExpired ? "red" : APPOINTMENT_TONE[appt.status]}>{holdExpired ? t.apptStatus.expired : t.apptStatus[appt.status]}</Badge>
      </div>
      {isPatient && !holdExpired && appt.status !== "completed" && (
        <div className="card mb-5 p-4"><StatusSteps status={appt.status} /></div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* ── Patient: pay ── */}
          {isPatient && appt.status === "awaiting_payment" && (
            holdExpired ? (
              <div className="card space-y-3">
                <p>{k.expiredText}</p>
                <Link href={`/doctors/${appt.doctor_id}`} className="btn-primary">{k.bookAgain}</Link>
              </div>
            ) : (
              <div className="card p-6">
                <h2 className="mb-4 text-xl font-bold">{k.payTitle}</h2>
                <PaymentPanel appointmentId={appt.id} userId={session.userId} amount={appt.price}
                  methods={(methods ?? []) as PaymentMethod[]} rejectionReason={payment?.status === "rejected" ? payment.rejection_reason : null} />
              </div>
            )
          )}

          {appt.status === "payment_review" && (
            <div className="card p-6 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-plum-50 text-plum-700" aria-hidden><Hourglass size={28} /></span>
              <h2 className="mt-3 text-xl font-extrabold">{isPatient ? k.checkingYou : k.checkingOther}</h2>
              <p className="mt-1 text-muted">
                {isPatient ? k.checkingYouText : k.checkingOtherText}
              </p>
            </div>
          )}

          {/* ── Consultation room ── */}
          {isParticipant && (appt.status === "confirmed" || appt.status === "completed") && (
            <>
              {appt.status === "confirmed" && callable && (
                <CallPanel appointmentId={appt.id} audioOnly={appt.consult_type === "audio"}
                  peerName={isDoctor ? patient?.full_name ?? k.thePatient : dr(doctor?.full_name)}
                  autoJoin={sp.answer === "1"} />
              )}
              <section>
                <h2 className="mb-3 text-lg font-semibold">{k.messages}</h2>
                <ChatPanel appointmentId={appt.id} userId={session.userId} initialMessages={(messages ?? []) as Message[]}
                  names={names} canSend={appt.status === "confirmed"} />
              </section>
            </>
          )}

          {appt.status === "completed" && appt.summary && (
            <div className="card">
              <h2 className="text-lg font-semibold">{k.summary}</h2>
              <p className="mt-2 whitespace-pre-line">{appt.summary}</p>
            </div>
          )}

          {isPatient && appt.status === "completed" && !review && (
            <div className="card"><ReviewForm appointmentId={appt.id} doctorId={appt.doctor_id} /></div>
          )}

          {appt.status === "cancelled" && (
            <div className="card"><p>{k.cancelledText}</p></div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card space-y-3">
            <h2 className="font-semibold">{k.details}</h2>
            {(isDoctor || admin) && patient && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">{t.common.patient}</dt><dd>{patient.full_name}</dd>
                <dt className="text-muted">{k.age}</dt><dd>{patient.age ?? "—"}</dd>
                <dt className="text-muted">{k.phone}</dt><dd><a href={`tel:${patient.phone}`} className="text-brand-700">{patient.phone}</a></dd>
              </dl>
            )}
            {appt.reason && (isParticipant || admin) && (
              <div>
                <p className="text-sm text-muted">{k.reason}</p>
                <p className="whitespace-pre-line">{appt.reason}</p>
              </div>
            )}
            {payment && (
              <p className="flex items-center justify-between text-sm">
                <span className="text-muted">{k.payment}</span>
                <Badge tone={PAYMENT_TONE[payment.status]}>{t.payStatus[payment.status]}</Badge>
              </p>
            )}
          </div>

          {isDoctor && appt.status === "confirmed" && (
            <div className="card"><CompleteForm appointmentId={appt.id} /></div>
          )}

          {(isDoctor || admin) && (
            <div className="card space-y-3">
              <h2 className="font-semibold">{k.notes} <span className="text-sm font-normal text-muted">{k.notesHint}</span></h2>
              {(notes ?? []).map((n) => (
                <p key={n.id} className="rounded-lg bg-canvas p-3 text-sm whitespace-pre-line">{n.note}</p>
              ))}
              {isDoctor && <NoteForm appointmentId={appt.id} />}
            </div>
          )}

          {((isPatient && ["awaiting_payment", "payment_review"].includes(appt.status) && !holdExpired) ||
            (admin && !isPatient && !["completed", "cancelled"].includes(appt.status))) && (
            <div className="card">
              <CancelButton appointmentId={appt.id} label={admin && !isPatient && appt.status === "confirmed" ? k.cancelRefund : k.cancelBooking} />
            </div>
          )}

          {isPatient && appt.status === "confirmed" && (
            <p className="text-sm text-muted">{k.cancelHelp}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
