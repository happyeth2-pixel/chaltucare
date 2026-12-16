import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { buildSlots } from "@/lib/slots";
import { formatDate } from "@/lib/format";
import { initials } from "@/components/doctors/DoctorCard";
import { BookingForm, type BookingOption } from "@/components/booking/BookingForm";
import type { Availability, DoctorWithProfile } from "@/lib/types";

export const metadata: Metadata = { title: "Doctor" };

export default async function DoctorPage(props: PageProps<"/doctors/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const now = new Date();
  const until = new Date(now.getTime() + 15 * 24 * 3600 * 1000);

  const [{ data: doctor }, { data: windows }, { data: taken }, { data: reviews }, session] = await Promise.all([
    supabase.from("doctors").select("*, profile:profiles(full_name)").eq("id", id).eq("status", "approved").maybeSingle<DoctorWithProfile>(),
    supabase.from("doctor_availability").select("*").eq("doctor_id", id),
    supabase.rpc("taken_slots", { p_doctor: id, p_from: now.toISOString(), p_to: until.toISOString() }),
    supabase.from("reviews").select("rating, comment, created_at").eq("doctor_id", id).order("created_at", { ascending: false }).limit(5),
    getSession(),
  ]);
  if (!doctor) notFound();

  const options: BookingOption[] = [
    doctor.offers_chat && { type: "chat" as const, label: "Chat", icon: "💬", price: doctor.price_chat },
    doctor.offers_audio && { type: "audio" as const, label: "Voice call", icon: "📞", price: doctor.price_audio },
    doctor.offers_video && { type: "video" as const, label: "Video call", icon: "🎥", price: doctor.price_video },
  ].filter((o): o is BookingOption => Boolean(o));

  const days = buildSlots((windows ?? []) as Availability[], doctor.slot_minutes, (taken ?? []) as string[]);
  const name = doctor.profile?.full_name ?? "";
  const isSelf = session?.userId === doctor.id;

  return (
    <div className="container-page grid gap-6 py-10 lg:grid-cols-[1fr_1.3fr]">
      <aside className="space-y-4">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">{initials(name)}</div>
            <div>
              <h1 className="text-2xl font-bold">Dr. {name}</h1>
              <p className="text-muted">{doctor.specialty} · {doctor.years_experience} years</p>
            </div>
          </div>
          {doctor.bio && <p className="mt-4 whitespace-pre-line">{doctor.bio}</p>}
          {doctor.qualifications && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Qualifications</h2>
              <p className="mt-1 whitespace-pre-line">{doctor.qualifications}</p>
            </div>
          )}
          <p className="mt-4 text-sm text-muted">Each consultation lasts up to {doctor.slot_minutes} minutes.</p>
        </div>
        {reviews && reviews.length > 0 && (
          <div className="card">
            <h2 className="font-semibold">What patients say</h2>
            <ul className="mt-3 space-y-3">
              {reviews.map((r, i) => (
                <li key={i} className="border-t border-line pt-3 first:border-0 first:pt-0">
                  <p className="text-amber-600" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></p>
                  {r.comment && <p className="mt-1">{r.comment}</p>}
                  <p className="mt-1 text-xs text-muted">{formatDate(r.created_at)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <section className="card p-6">
        <h2 className="mb-5 text-xl font-bold">Book a consultation</h2>
        {!doctor.is_available ? (
          <p className="alert-info">Dr. {name} is not taking new bookings right now.</p>
        ) : isSelf ? (
          <p className="alert-info">This is your public profile. Patients book here.</p>
        ) : !session ? (
          <div className="space-y-3">
            <p className="text-muted">Sign in or create a free account to book.</p>
            <Link href={`/login?next=/doctors/${doctor.id}`} className="btn-primary btn-lg w-full">Sign in to book</Link>
            <Link href={`/register?next=/doctors/${doctor.id}`} className="btn-secondary w-full">Create account</Link>
          </div>
        ) : (
          <BookingForm doctorId={doctor.id} options={options} days={days} />
        )}
      </section>
    </div>
  );
}
