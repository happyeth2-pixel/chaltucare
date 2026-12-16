import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TIME_ZONE } from "@/lib/format";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { AvailabilityToggle } from "@/components/dashboard/AvailabilityToggle";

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

  return (
    <div className="container-page space-y-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Good day, Dr. {session.profile.full_name.split(" ")[0]}</h1>
          <p className="text-muted">{todays.length} consultation{todays.length === 1 ? "" : "s"} today</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AvailabilityToggle available={doctor.is_available} />
          <Link href="/doctor/settings" className="btn-secondary">Profile & hours</Link>
          {doctor.can_verify_payments && <Link href="/doctor/payments" className="btn-secondary">Payments ({reviewing.length})</Link>}
          <Link href={`/doctors/${doctor.id}`} className="btn-secondary">Public page</Link>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">Today</h2>
        <AppointmentList items={todays} show="patient" empty="Nothing scheduled today" />
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Upcoming</h2>
        <AppointmentList items={upcoming} show="patient" empty="No upcoming consultations" />
      </section>
      {reviewing.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Waiting for payment approval</h2>
          <AppointmentList items={reviewing} show="patient" empty="" />
        </section>
      )}
      <section>
        <h2 className="mb-3 text-xl font-bold">Recently completed</h2>
        <AppointmentList items={recent} show="patient" empty="No completed consultations yet" />
      </section>
    </div>
  );
}
