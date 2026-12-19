import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isAdmin, requireSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { ExchangeRateForm } from "@/components/admin/ExchangeRateForm";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { DoctorSettingsForm } from "@/components/dashboard/DoctorSettingsForm";
import { AvailabilityEditor } from "@/components/dashboard/AvailabilityEditor";
import type { Availability } from "@/lib/types";

export const metadata: Metadata = { title: "Profile & hours" };

export default async function DoctorSettingsPage() {
  const [session, { t }] = await Promise.all([requireSession(["doctor", "admin"]), getI18n()]);
  const s = t.settings;
  if (!session.doctor) redirect("/apply");
  const supabase = await createClient();
  const { data: windows } = await supabase.from("doctor_availability").select("*").eq("doctor_id", session.userId);
  return (
    <div className="container-page max-w-3xl space-y-6 py-8">
      <PageHeader title={s.title} />
      {isAdmin(session) && <section className="card border-2 border-sage-200 p-6"><ExchangeRateForm /></section>}
      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">{s.publicProfile}</h2>
        <DoctorSettingsForm doctor={session.doctor} />
      </section>
      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">{s.weekly}</h2>
        <AvailabilityEditor initial={(windows ?? []) as Availability[]} />
      </section>
    </div>
  );
}
