import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { APPOINTMENT_STATUS, CONSULT_LABEL, PAYMENT_STATUS, formatBirr, formatDateTime, isHoldExpired } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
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
  const session = await requireSession();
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
    isDoctor || session.profile.role === "admin"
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
    [appt.patient_id]: patient?.full_name ?? "Patient",
    [appt.doctor_id]: `Dr. ${doctor?.full_name ?? ""}`,
  };
  const status = APPOINTMENT_STATUS[appt.status];
  const holdExpired = isHoldExpired(appt.status, appt.created_at);
  const callable = appt.consult_type !== "chat";

  return (
    <div className="container-page py-8">
      <Link href="/dashboard" className="text-sm font-medium text-brand-700 hover:underline">← Back to dashboard</Link>

      <div className="mt-3 mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {isDoctor ? patient?.full_name : `Dr. ${doctor?.full_name}`}
          </h1>
          <p className="mt-1 text-muted">
            {CONSULT_LABEL[appt.consult_type]} · {formatDateTime(appt.scheduled_at)} · {appt.duration_minutes} min · {formatBirr(appt.price)}
          </p>
        </div>
        <Badge tone={holdExpired ? "red" : status.tone}>{holdExpired ? "Booking expired" : status.label}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* ── Patient: pay ── */}
          {isPatient && appt.status === "awaiting_payment" && (
            holdExpired ? (
              <div className="card space-y-3">
                <p>This booking expired because payment wasn&apos;t sent within 60 minutes.</p>
                <Link href={`/doctors/${appt.doctor_id}`} className="btn-primary">Book again</Link>
              </div>
            ) : (
              <div className="card p-6">
                <h2 className="mb-4 text-xl font-bold">Pay for your consultation</h2>
                <PaymentPanel appointmentId={appt.id} userId={session.userId} amount={appt.price}
                  methods={(methods ?? []) as PaymentMethod[]} rejectionReason={payment?.status === "rejected" ? payment.rejection_reason : null} />
              </div>
            )
          )}

          {appt.status === "payment_review" && (
            <div className="card p-6 text-center">
              <p className="text-4xl" aria-hidden>⏳</p>
              <h2 className="mt-2 text-xl font-bold">{isPatient ? "We are checking your payment" : "Payment is being checked"}</h2>
              <p className="mt-1 text-muted">
                {isPatient ? "This usually takes less than an hour during working hours. This page updates by itself." : "The consultation opens once the payment is approved."}
              </p>
            </div>
          )}

          {/* ── Consultation room ── */}
          {isParticipant && (appt.status === "confirmed" || appt.status === "completed") && (
            <>
              {appt.status === "confirmed" && callable && (
                <CallPanel appointmentId={appt.id} audioOnly={appt.consult_type === "audio"}
                  peerName={isDoctor ? patient?.full_name ?? "the patient" : `Dr. ${doctor?.full_name ?? ""}`}
                  autoJoin={sp.answer === "1"} />
              )}
              <section>
                <h2 className="mb-3 text-lg font-semibold">Messages</h2>
                <ChatPanel appointmentId={appt.id} userId={session.userId} initialMessages={(messages ?? []) as Message[]}
                  names={names} canSend={appt.status === "confirmed"} />
              </section>
            </>
          )}

          {appt.status === "completed" && appt.summary && (
            <div className="card">
              <h2 className="text-lg font-semibold">Doctor&apos;s summary</h2>
              <p className="mt-2 whitespace-pre-line">{appt.summary}</p>
            </div>
          )}

          {isPatient && appt.status === "completed" && !review && (
            <div className="card"><ReviewForm appointmentId={appt.id} doctorId={appt.doctor_id} /></div>
          )}

          {appt.status === "cancelled" && (
            <div className="card"><p>This consultation was cancelled.</p></div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card space-y-3">
            <h2 className="font-semibold">Details</h2>
            {(isDoctor || session.profile.role === "admin") && patient && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">Patient</dt><dd>{patient.full_name}</dd>
                <dt className="text-muted">Age</dt><dd>{patient.age ?? "—"}</dd>
                <dt className="text-muted">Phone</dt><dd><a href={`tel:${patient.phone}`} className="text-brand-700">{patient.phone}</a></dd>
              </dl>
            )}
            {appt.reason && (isParticipant || session.profile.role === "admin") && (
              <div>
                <p className="text-sm text-muted">Reason for visit</p>
                <p className="whitespace-pre-line">{appt.reason}</p>
              </div>
            )}
            {payment && (
              <p className="flex items-center justify-between text-sm">
                <span className="text-muted">Payment</span>
                <Badge tone={PAYMENT_STATUS[payment.status].tone}>{PAYMENT_STATUS[payment.status].label}</Badge>
              </p>
            )}
          </div>

          {isDoctor && appt.status === "confirmed" && (
            <div className="card"><CompleteForm appointmentId={appt.id} /></div>
          )}

          {(isDoctor || session.profile.role === "admin") && (
            <div className="card space-y-3">
              <h2 className="font-semibold">Private notes <span className="text-sm font-normal text-muted">(patient can&apos;t see)</span></h2>
              {(notes ?? []).map((n) => (
                <p key={n.id} className="rounded-lg bg-canvas p-3 text-sm whitespace-pre-line">{n.note}</p>
              ))}
              {isDoctor && <NoteForm appointmentId={appt.id} />}
            </div>
          )}

          {((isPatient && ["awaiting_payment", "payment_review"].includes(appt.status) && !holdExpired) ||
            (session.profile.role === "admin" && !["completed", "cancelled"].includes(appt.status))) && (
            <div className="card">
              <CancelButton appointmentId={appt.id} label={session.profile.role === "admin" && appt.status === "confirmed" ? "Cancel & mark refunded" : "Cancel booking"} />
            </div>
          )}

          {isPatient && appt.status === "confirmed" && (
            <p className="text-sm text-muted">Need to cancel a confirmed consultation? Message the doctor or contact support.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
