import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { buildSlots } from "@/lib/slots";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { initials } from "@/components/doctors/DoctorCard";
import { BookingForm, type BookingOption } from "@/components/booking/BookingForm";
import type { Availability, DoctorWithProfile } from "@/lib/types";
import { SITE_URL, jsonLd, pageMeta, publicClient } from "@/lib/site";

export async function generateMetadata(props: PageProps<"/doctors/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { title: "Doctor" };
  const { data: d } = await publicClient().from("doctors")
    .select("specialty, years_experience, bio, price_chat, price_audio, price_video, offers_chat, offers_audio, offers_video, profile:profiles(full_name)")
    .eq("id", id).eq("status", "approved").maybeSingle();
  if (!d) return { title: "Doctor", robots: { index: false } };
  const name = (d.profile as unknown as { full_name: string } | null)?.full_name ?? "";
  const prices = [d.offers_chat && d.price_chat, d.offers_audio && d.price_audio, d.offers_video && d.price_video].filter((p): p is number => typeof p === "number");
  const from = prices.length ? ` From ${Math.min(...prices)} Birr.` : "";
  const title = `Dr. ${name} — ${d.specialty} online`;
  const description = `Book a private chat, voice or video consultation with Dr. ${name}, ${d.specialty.toLowerCase()} with ${d.years_experience}+ years of experience.${from} Pay with Telebirr or bank.`;
  return pageMeta({ title, description, path: `/doctors/${id}`, type: "profile" });
}

export default async function DoctorPage(props: PageProps<"/doctors/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const now = new Date();
  const until = new Date(now.getTime() + 15 * 24 * 3600 * 1000);

  const [{ data: doctor }, { data: windows }, { data: taken }, { data: reviews }, session, { t, locale }] = await Promise.all([
    supabase.from("doctors").select("*, profile:profiles(full_name)").eq("id", id).eq("status", "approved").maybeSingle<DoctorWithProfile>(),
    supabase.from("doctor_availability").select("*").eq("doctor_id", id),
    supabase.rpc("taken_slots", { p_doctor: id, p_from: now.toISOString(), p_to: until.toISOString() }),
    supabase.from("reviews").select("rating, comment, created_at").eq("doctor_id", id).order("created_at", { ascending: false }).limit(5),
    getSession(),
    getI18n(),
  ]);
  const k = t.doctorPage;
  if (!doctor) notFound();

  const options: BookingOption[] = [
    doctor.offers_chat && { type: "chat" as const, label: t.consult.chat, icon: "chat", price: doctor.price_chat },
    doctor.offers_audio && { type: "audio" as const, label: t.consult.audio, icon: "audio", price: doctor.price_audio },
    doctor.offers_video && { type: "video" as const, label: t.consult.video, icon: "video", price: doctor.price_video },
  ].filter((o): o is BookingOption => Boolean(o));

  const days = buildSlots((windows ?? []) as Availability[], doctor.slot_minutes, (taken ?? []) as string[], 14, new Date(), locale);
  const name = doctor.profile?.full_name ?? "";
  const isSelf = session?.userId === doctor.id;

  const prices = options.map((o) => o.price);
  const rated = (reviews ?? []).length;
  const physician = {
    "@context": "https://schema.org", "@type": "Physician",
    name: `Dr. ${name}`, url: `${SITE_URL}/doctors/${doctor.id}`, description: doctor.bio || undefined,
    medicalSpecialty: /gyn|obstet/i.test(doctor.specialty) ? "Gynecologic" : undefined,
    knowsAbout: doctor.specialty, availableService: options.map((o) => ({ "@type": "MedicalProcedure", name: `${o.type === "chat" ? "Chat" : o.type === "audio" ? "Voice call" : "Video call"} consultation (online)` })),
    priceRange: prices.length ? `${Math.min(...prices)}–${Math.max(...prices)} ETB` : undefined,
    areaServed: { "@type": "Country", name: "Ethiopia" }, isAcceptingNewPatients: doctor.is_available,
    ...(rated ? { aggregateRating: { "@type": "AggregateRating", ratingValue: ((reviews ?? []).reduce((a, r) => a + r.rating, 0) / rated).toFixed(1), reviewCount: rated } } : {}),
  };

  return (
    <div className="container-page grid grid-cols-1 gap-5 py-5 sm:py-10 lg:grid-cols-[1fr_1.3fr]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(physician)} />
      <aside className="min-w-0 space-y-4">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-plum-700 font-display text-3xl font-semibold text-white italic">{initials(name)}</div>
            <div>
              <h1 className="font-display text-2xl font-semibold">{fmt(t.common.dr, { name })}</h1>
              <p className="font-bold text-muted">{doctor.specialty} · {fmt(t.common.yearsShort, { n: doctor.years_experience })}</p>
            </div>
          </div>
          {doctor.bio && <p className="mt-4 whitespace-pre-line">{doctor.bio}</p>}
          {doctor.qualifications && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">{k.qualifications}</h2>
              <p className="mt-1 whitespace-pre-line">{doctor.qualifications}</p>
            </div>
          )}
          <p className="mt-4 text-sm text-muted">{fmt(k.lasts, { n: doctor.slot_minutes })}</p>
        </div>
        {reviews && reviews.length > 0 && (
          <div className="card">
            <h2 className="font-semibold">{k.reviews}</h2>
            <ul className="mt-3 space-y-3">
              {reviews.map((r, i) => (
                <li key={i} className="border-t border-line pt-3 first:border-0 first:pt-0">
                  <p className="text-amber-600" aria-label={fmt(k.outOf5, { n: r.rating })}>{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></p>
                  {r.comment && <p className="mt-1">{r.comment}</p>}
                  <p className="mt-1 text-xs text-muted">{formatDate(r.created_at, locale)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <section className="card min-w-0 p-5 sm:p-6">
        <h2 className="mb-5 font-display text-2xl font-semibold">{k.bookTitle}</h2>
        {!doctor.is_available ? (
          <p className="alert-info">{fmt(k.notTaking, { name: fmt(t.common.dr, { name }) })}</p>
        ) : isSelf ? (
          <p className="alert-info">{k.isSelf}</p>
        ) : !session ? (
          <div className="space-y-3">
            <p className="text-muted">{k.signInFirst}</p>
            <Link href={`/login?next=/doctors/${doctor.id}`} className="btn-primary btn-lg w-full">{k.signInToBook}</Link>
            <Link href={`/register?next=/doctors/${doctor.id}`} className="btn-secondary w-full">{k.createAccount}</Link>
          </div>
        ) : (
          <BookingForm doctorId={doctor.id} options={options} days={days} />
        )}
      </section>
    </div>
  );
}
