import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, CreditCard, Share2, Stethoscope, Users, Wallet, Banknote } from "lucide-react";
import addis from "../../../public/images/addis.jpg";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { rich } from "@/lib/i18n/rich";
import { Money } from "@/components/ui/Money";
import { createClient } from "@/lib/supabase/server";
import { isoDaysAgo } from "@/lib/format";
import { DashHero, greeting, todayLabel } from "@/components/dashboard/DashHero";
import { StatTile } from "@/components/dashboard/StatTile";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = { title: "Admin" };

const SHORTCUTS = [
  { href: "/admin/doctors", key: "doctors", icon: Stethoscope, tone: "bg-sage-50 text-sage-700" },
  { href: "/admin/payment-methods", key: "methods", icon: CreditCard, tone: "bg-coral-50 text-coral-600" },
  { href: "/admin/social", key: "social", icon: Share2, tone: "bg-plum-50 text-plum-700" },
] as const;

export default async function AdminHome() {
  const [session, { t, locale }] = await Promise.all([requireAdmin(), getI18n()]);
  const a = t.admin;
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };
  const since = isoDaysAgo(30);
  const [reviewing, pendingDoctors, confirmed, patients, revenue, latest] = await Promise.all([
    supabase.from("payments").select("id", head).eq("status", "under_review"),
    supabase.from("doctors").select("id", head).eq("status", "pending"),
    supabase.from("appointments").select("id", head).eq("status", "confirmed"),
    supabase.from("profiles").select("id", head).eq("role", "patient"),
    supabase.from("payments").select("amount").eq("status", "approved").gte("reviewed_at", since),
    supabase.from("appointments")
      .select("*, doctor:profiles!appointments_doctor_id_fkey(full_name), patient:profiles!appointments_patient_id_fkey(full_name)")
      .order("created_at", { ascending: false }).limit(6),
  ]);
  const income = (revenue.data ?? []).reduce((s, p) => s + (p.amount as number), 0);
  const toCheck = reviewing.count ?? 0;
  const applications = pendingDoctors.count ?? 0;

  return (
    <div className="space-y-8">
      <DashHero image={addis} eyebrow={todayLabel(locale)} title={`${greeting(t)}, ${session.profile.full_name.split(" ")[0]}`}
        subtitle={toCheck > 0
          ? rich(a.waiting, { n: <strong className="text-white">{toCheck}</strong> })
          : a.allChecked}>
        <Link href="/admin/payments" className="btn-primary btn-lg"><Wallet size={20} /> {a.checkPayments}</Link>
      </DashHero>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatTile icon={Wallet} label={a.toCheck} value={toCheck} href="/admin/payments" tone="coral" urgent={toCheck > 0} />
        <StatTile icon={Stethoscope} label={a.applications} value={applications} href="/admin/doctors" tone="sage" urgent={applications > 0} delay={70} />
        <StatTile icon={CalendarCheck} label={a.confirmed} value={confirmed.count ?? 0} href="/admin/appointments" delay={140} />
        <StatTile icon={Users} label={a.patients} value={patients.count ?? 0} tone="sage" delay={210} />
        <div className="col-span-2 lg:col-span-1">
          <Reveal delay={280} variant="scale" className="h-full">
            <div className="relative h-full overflow-hidden rounded-3xl bg-plum-700 p-5 text-white">
              <div aria-hidden className="absolute -right-10 -bottom-12 h-36 w-36 rounded-full bg-coral-400/30" style={{ animation: "float 7s ease-in-out infinite" }} />
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-coral-200"><Banknote size={22} /></span>
              <Money birr={income} layout="stack" className="relative mt-4 font-display text-3xl font-semibold sm:text-4xl" usdClassName="text-sage-200" />
              <p className="relative mt-1 text-[15px] font-bold text-plum-100">{a.income}</p>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold">{a.latest}</h2>
            <Link href="/admin/appointments" className="flex items-center gap-1 text-[15px] font-bold text-coral-600">{t.common.seeAll} <ArrowRight size={16} /></Link>
          </div>
          <AppointmentList items={(latest.data ?? []) as AppointmentRow[]} show="both" empty={a.noBookings} />
        </section>
        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold">{a.manage}</h2>
          <ul className="space-y-3">
            {SHORTCUTS.map((s, i) => (
              <Reveal as="li" key={s.href} delay={i * 90} variant="left">
                <Link href={s.href} className="card group flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:rotate-6 ${s.tone}`}><s.icon size={22} /></span>
                  <span className="flex-1">
                    <span className="block font-extrabold">{a.nav[s.key]}</span>
                    <span className="block text-sm text-muted">{a.shortcuts[s.key]}</span>
                  </span>
                  <ArrowRight size={18} className="text-muted transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
