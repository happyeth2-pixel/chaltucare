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
import { CONSULT_LABEL, formatDateTime, isHoldExpired } from "@/lib/format";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { StatusSteps } from "@/components/ui/StatusSteps";
import { ConsultIcon } from "@/components/ui/ConsultIcon";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = { title: "Home" };

/** The one thing the patient should do next, as a single big button. */
function NextAction({ a }: { a: AppointmentRow }) {
  const href = `/appointments/${a.id}`;
  if (a.status === "awaiting_payment") {
    return <Link href={href} className="btn-primary btn-lg w-full"><Wallet size={20} /> Pay now</Link>;
  }
  if (a.status === "payment_review") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-plum-50 p-4 text-plum-800">
        <Hourglass size={22} className="shrink-0" />
        <p className="text-[15px] font-semibold">We are checking your payment. You&apos;ll get a message when it&apos;s done.</p>
      </div>
    );
  }
  const Icon = a.consult_type === "video" ? Video : a.consult_type === "audio" ? Phone : MessageCircle;
  return (
    <Link href={href} className="btn btn-lg w-full bg-sage-600 text-white hover:bg-sage-700">
      <Icon size={20} /> {a.consult_type === "chat" ? "Open chat" : "Open — chat or call"}
    </Link>
  );
}

export default async function PatientDashboard() {
  const session = await requireSession();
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
      <DashHero image={heroImg} position="35% center" eyebrow={todayLabel()} title={`${greeting()}, ${firstName}`}
        subtitle={next ? "Your next visit is below." : "Need advice? A doctor is one tap away."}>
        <Link href="/doctors" className="btn-primary btn-lg">{next ? "Book another visit" : "Talk to a doctor"} <ArrowRight size={20} /></Link>
      </DashHero>

      {session.doctor?.status === "pending" && (
        <p className="alert-info">Your doctor application is being reviewed. We&apos;ll let you know.</p>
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
              <p className="text-sm font-bold tracking-[0.12em] text-coral-600 uppercase">Your next visit</p>
              <p className="truncate text-xl font-extrabold">Dr. {next.doctor?.full_name}</p>
              <p className="text-[15px] text-muted">{CONSULT_LABEL[next.consult_type]} · {formatDateTime(next.scheduled_at)}</p>
            </div>
          </div>
          <StatusSteps status={next.status} />
          <NextAction a={next} />
        </Reveal>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatTile icon={CalendarClock} label="Coming up" value={active.length} tone="coral" delay={60} />
        <StatTile icon={CheckCircle2} label="Visits done" value={done} tone="sage" delay={130} />
      </div>

      {active.length > 1 && (
        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold">Also coming up</h2>
          <AppointmentList items={active.slice(1)} show="doctor" empty="" />
        </section>
      )}

      <Reveal variant="curtain" className="relative overflow-hidden rounded-3xl bg-plum-900">
        <Image src={stethoscope} alt="" fill placeholder="blur" quality={55} sizes="(min-width: 768px) 700px, 100vw" className="object-cover opacity-40" />
        <div className="relative flex items-start gap-4 p-6 text-white">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-coral-200"><Lightbulb size={22} /></span>
          <div>
            <p className="text-lg font-extrabold">Before your visit</p>
            <p className="mt-1 text-white/85">Write your questions down, and keep any test results or medicine boxes close. Find a quiet place with good network.</p>
          </div>
        </div>
      </Reveal>

      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold">Past visits</h2>
        <AppointmentList items={past} show="doctor" empty="Nothing here yet" emptyHint="Your finished visits will show here." />
      </section>
    </div>
  );
}
