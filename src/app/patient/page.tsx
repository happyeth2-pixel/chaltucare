import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";

export const metadata: Metadata = { title: "My consultations" };

export default async function PatientDashboard() {
  const session = await requireSession();
  const supabase = await createClient();
  const { data } = await supabase.from("appointments")
    .select("*, doctor:profiles!appointments_doctor_id_fkey(full_name)")
    .eq("patient_id", session.userId)
    .order("scheduled_at", { ascending: false }).limit(100);
  const all = (data ?? []) as AppointmentRow[];
  const active = all.filter((a) => ["awaiting_payment", "payment_review", "confirmed"].includes(a.status))
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const past = all.filter((a) => !active.includes(a));
  const firstName = session.profile.full_name.split(" ")[0];

  return (
    <div className="container-page space-y-8 py-8">
      <div className="card flex flex-col gap-4 bg-brand-600 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Hello, {firstName} 👋</h1>
          <p className="text-brand-100">How are you feeling today?</p>
        </div>
        <Link href="/doctors" className="btn btn-lg bg-white text-brand-700 hover:bg-brand-50">Book a consultation</Link>
      </div>

      {session.profile.role === "patient" && session.doctor?.status === "pending" && (
        <p className="alert-info">Your doctor application is being reviewed. We&apos;ll notify you when it&apos;s approved.</p>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">Upcoming</h2>
        <AppointmentList items={active} show="doctor" empty="No upcoming consultations"
          emptyHint={<Link href="/doctors" className="font-semibold text-brand-700">Find a doctor →</Link>} />
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">History</h2>
        <AppointmentList items={past} show="doctor" empty="No past consultations yet" />
      </section>
      <p className="text-sm text-muted"><Link href="/profile" className="font-medium text-brand-700">Edit my details</Link></p>
    </div>
  );
}
