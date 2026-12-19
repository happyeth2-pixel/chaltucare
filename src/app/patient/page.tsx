import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CalendarClock, CheckCircle2, Hourglass, Lightbulb, MessageCircle, Phone, Video, Wallet } from "lucide-react";
import heroImg from "../../../public/images/woman-call.jpg";
import stethoscope from "../../../public/images/stethoscope.jpg";
import { DashHero, greeting, todayLabel } from "@/components/dashboard/DashHero";
import { StatTile } from "@/components/dashboard/StatTile";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, isHoldExpired } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dict/en";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { StatusSteps } from "@/components/ui/StatusSteps";
import { ConsultIcon } from "@/components/ui/ConsultIcon";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = { title: "Home" };

/** The one thing the patient should do next, as a single big button. */
function NextAction({ a, t }: { a: AppointmentRow; t: Dict }) {
  const href = `/appointments/${a.id}`;
  if (a.status === "awaiting_payment") {
    return <Link href={href} className="btn-primary btn-lg w-full"><Wallet size={20} /> {t.patient.payNow}</Link>;
  }
  if (a.status === "payment_review") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-plum-50 p-4 text-plum-800">
        <Hourglass size={22} className="shrink-0" />
        <p className="text-[15px] font-semibold">{t.patient.checking}</p>
      </div>
    );
  }
  const Icon = a.consult_type === "video" ? Video : a.consult_type === "audio" ? Phone : MessageCircle;
  return (
    <Link href={href} className="btn btn-lg w-full bg-sage-600 text-white hover:bg-sage-700">
      <Icon size={20} /> {a.consult_type === "chat" ? t.patient.openChat : t.patient.openCall}
    </Link>
  );
}

export default async function PatientDashboard() {
  const [session, { t, locale }] = await Promise.all([requireSession(), getI18n()]);
  const p = t.patient;
  const supabase = await createClient();
  const { data } = await supabase.from("appointments")
    .select("*, doctor:profiles!appointments_doctor_id_fkey(full_name)")
    .eq("patient_id", session.userId)
    .order("scheduled_at", { ascending: false }).limit(100);
  const all = (data ?? []) as AppointmentRow[];
  const active = all
    .filter((a) => ["awaiting_payment", "payment_review", "confirmed"].includes(a.status) && !isHoldExpired(a.status, a.created_at))
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const past = all.filter((a) => !active.includes(a));
  const next = active[0];
  const firstName = session.profile.full_name.split(" ")[0];

  const done = all.filter((a) => a.status === "completed").length;

  return (
    <div className="container-page max-w-3xl space-y-6 py-6">
      <DashHero image={heroImg} position="35% center" eyebrow={todayLabel(locale)} title={`${greeting(t)}, ${firstName}`}
        subtitle={next ? p.nextBelow : p.needAdvice}>
        <Link href="/doctors" className="btn-primary btn-lg">{next ? p.bookAnother : p.talk} <ArrowRight size={20} /></Link>
      </DashHero>

      {session.doctor?.status === "pending" && (
        <p className="alert-info">{p.applicationPending}</p>
      )}

      {next ? (
        <Reveal delay={80} className="card relative space-y-5 overflow-hidden p-5 sm:p-6">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-coral-400 via-plum-400 to-sage-400" />
          <div className="flex items-center gap-3">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-coral-50 text-coral-600">
              <ConsultIcon type={next.consult_type} size={26} />
              {next.status === "confirmed" && <span className="absolute inset-0 rounded-2xl ring-2 ring-coral-300" style={{ animation: "pulse-ring 2s ease-out infinite" }} />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[0.12em] text-coral-600 uppercase">{p.nextVisit}</p>
              <p className="truncate text-xl font-extrabold">{fmt(t.common.dr, { name: next.doctor?.full_name ?? "" })}</p>
              <p className="text-[15px] text-muted">{t.consult[next.consult_type]} · {formatDateTime(next.scheduled_at, locale)}</p>
            </div>
          </div>
          <StatusSteps status={next.status} />
          <NextAction a={next} t={t} />
        </Reveal>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatTile icon={CalendarClock} label={p.comingUp} value={active.length} tone="coral" delay={60} />
        <StatTile icon={CheckCircle2} label={p.visitsDone} value={done} tone="sage" delay={130} />
      </div>

      {active.length > 1 && (
        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold">{p.alsoComing}</h2>
          <AppointmentList items={active.slice(1)} show="doctor" empty="" />
        </section>
      )}

      <Reveal variant="curtain" className="relative overflow-hidden rounded-3xl bg-plum-900">
        <Image src={stethoscope} alt="" fill placeholder="blur" quality={55} sizes="(min-width: 768px) 700px, 100vw" className="object-cover opacity-40" />
        <div className="relative flex items-start gap-4 p-6 text-white">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-coral-200"><Lightbulb size={22} /></span>
          <div>
            <p className="text-lg font-extrabold">{p.beforeTitle}</p>
            <p className="mt-1 text-white/85">{p.beforeText}</p>
          </div>
        </div>
      </Reveal>

      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold">{p.past}</h2>
        <AppointmentList items={past} show="doctor" empty={p.nothing} emptyHint={p.nothingHint} />
      </section>
    </div>
  );
}
