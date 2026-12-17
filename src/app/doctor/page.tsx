import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TIME_ZONE } from "@/lib/format";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { AvailabilityToggle } from "@/components/dashboard/AvailabilityToggle";
import { CalendarClock, CalendarDays, CheckCircle2, Clock, ExternalLink, Hourglass, Wallet } from "lucide-react";
import stethoscope from "../../../public/images/stethoscope.jpg";
import { DashHero, greeting, todayLabel } from "@/components/dashboard/DashHero";
import { StatTile } from "@/components/dashboard/StatTile";

export const metadata: Metadata = { title: "Doctor dashboard" };

function addisDay(iso: string | Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));
}

export default async function DoctorDashboard() {
  const session = await requireSession(["doctor", "admin"]);
  const doctor = session.doctor;
  if (!doctor) redirect("/apply");
  const supabase = await createClient();
  const { data } = await supabase.from("appointments")
    .select("*, patient:profiles!appointments_patient_id_fkey(full_name)")
    .eq("doctor_id", session.userId)
    .order("scheduled_at", { ascending: true }).limit(200);
  const all = (data ?? []) as AppointmentRow[];
  const today = addisDay(new Date());
  const confirmed = all.filter((a) => a.status === "confirmed");
  const todays = confirmed.filter((a) => addisDay(a.scheduled_at) === today);
  const upcoming = confirmed.filter((a) => addisDay(a.scheduled_at) !== today);
  const reviewing = all.filter((a) => a.status === "payment_review");
  const recent = all.filter((a) => a.status === "completed").reverse().slice(0, 10);

  const done = all.filter((a) => a.status === "completed").length;
  const section = (title: string, icon: React.ReactNode, body: React.ReactNode) => (
    <section>
      <h2 className="mb-3 flex items-center gap-2 font-display text-2xl font-semibold">{icon}{title}</h2>
      {body}
    </section>
  );

  return (
    <div className="container-page max-w-4xl space-y-8 py-6">
      <DashHero image={stethoscope} eyebrow={todayLabel()} title={`${greeting()}, Dr. ${session.profile.full_name.split(" ")[0]}`}
        subtitle={todays.length
          ? <>You have <strong className="text-white">{todays.length} visit{todays.length === 1 ? "" : "s"}</strong> today.</>
          : "No visits today yet."}>
        <AvailabilityToggle available={doctor.is_available} />
        <Link href="/doctor/settings" className="btn border-2 border-white/40 text-white hover:bg-white/10"><Clock size={18} /> Profile & hours</Link>
        <Link href={`/doctors/${doctor.id}`} className="btn border-2 border-white/40 text-white hover:bg-white/10"><ExternalLink size={18} /> Public page</Link>
      </DashHero>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile icon={CalendarClock} label="Today" value={todays.length} tone="coral" />
        <StatTile icon={CalendarDays} label="Upcoming" value={upcoming.length} delay={70} />
        <StatTile icon={Wallet} label="Payments waiting" value={reviewing.length} tone="sage" urgent={doctor.can_verify_payments && reviewing.length > 0}
          href={doctor.can_verify_payments ? "/doctor/payments" : undefined} delay={140} />
        <StatTile icon={CheckCircle2} label="Visits done" value={done} tone="sage" delay={210} />
      </div>

      {section("Today", <CalendarClock size={22} className="text-coral-600" />,
        <AppointmentList items={todays} show="patient" empty="Nothing scheduled today" />)}
      {section("Upcoming", <CalendarDays size={22} className="text-plum-400" />,
        <AppointmentList items={upcoming} show="patient" empty="No upcoming visits" />)}
      {reviewing.length > 0 && section("Waiting for payment approval", <Hourglass size={22} className="text-amber-600" />,
        <AppointmentList items={reviewing} show="patient" empty="" />)}
      {section("Recently completed", <CheckCircle2 size={22} className="text-sage-600" />,
        <AppointmentList items={recent} show="patient" empty="No completed visits yet" />)}
    </div>
  );
}
