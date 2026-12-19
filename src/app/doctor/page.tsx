import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isAdmin, requireSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { rich } from "@/lib/i18n/rich";
import { createClient } from "@/lib/supabase/server";
import { TIME_ZONE } from "@/lib/format";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { AvailabilityToggle } from "@/components/dashboard/AvailabilityToggle";
import { CalendarClock, CalendarDays, CheckCircle2, Clock, ExternalLink, Hourglass, LayoutGrid, Wallet } from "lucide-react";
import stethoscope from "../../../public/images/stethoscope.jpg";
import { DashHero, greeting, todayLabel } from "@/components/dashboard/DashHero";
import { StatTile } from "@/components/dashboard/StatTile";

export const metadata: Metadata = { title: "Doctor dashboard" };

function addisDay(iso: string | Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));
}

export default async function DoctorDashboard() {
  const [session, { t, locale }] = await Promise.all([requireSession(["doctor", "admin"]), getI18n()]);
  const k = t.doctorDash;
  const admin = isAdmin(session);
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
      <DashHero image={stethoscope} eyebrow={todayLabel(locale)} title={`${greeting(t)}, ${fmt(t.common.dr, { name: session.profile.full_name.split(" ")[0] })}`}
        subtitle={todays.length
          ? rich(k.visitsToday, { n: <strong className="text-white">{todays.length}</strong> })
          : k.noVisits}>
        <AvailabilityToggle available={doctor.is_available} />
        <Link href="/doctor/settings" className="btn border-2 border-white/40 text-white hover:bg-white/10"><Clock size={18} /> {k.profileHours}</Link>
        <Link href={`/doctors/${doctor.id}`} className="btn border-2 border-white/40 text-white hover:bg-white/10"><ExternalLink size={18} /> {k.publicPage}</Link>
        {admin && <Link href="/admin" className="btn border-2 border-white/40 text-white hover:bg-white/10"><LayoutGrid size={18} /> {k.adminArea}</Link>}
      </DashHero>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile icon={CalendarClock} label={k.today} value={todays.length} tone="coral" />
        <StatTile icon={CalendarDays} label={k.upcoming} value={upcoming.length} delay={70} />
        <StatTile icon={Wallet} label={k.paymentsWaiting} value={reviewing.length} tone="sage" urgent={(admin || doctor.can_verify_payments) && reviewing.length > 0}
          href={admin ? "/admin/payments" : doctor.can_verify_payments ? "/doctor/payments" : undefined} delay={140} />
        <StatTile icon={CheckCircle2} label={k.visitsDone} value={done} tone="sage" delay={210} />
      </div>

      {section(k.today, <CalendarClock size={22} className="text-coral-600" />,
        <AppointmentList items={todays} show="patient" empty={k.nothingToday} />)}
      {section(k.upcoming, <CalendarDays size={22} className="text-plum-400" />,
        <AppointmentList items={upcoming} show="patient" empty={k.noUpcoming} />)}
      {reviewing.length > 0 && section(k.waitingApproval, <Hourglass size={22} className="text-amber-600" />,
        <AppointmentList items={reviewing} show="patient" empty="" />)}
      {section(k.recent, <CheckCircle2 size={22} className="text-sage-600" />,
        <AppointmentList items={recent} show="patient" empty={k.noCompleted} />)}
    </div>
  );
}
