import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CreditCard, Lock, MessageCircle, Phone, Search, ShieldCheck, Smartphone, Stethoscope, Video, Wallet } from "lucide-react";
import { pageMeta } from "@/lib/site";
import { listApprovedDoctors } from "@/lib/data/doctors";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { DashHero } from "@/components/dashboard/DashHero";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/motion/Reveal";
import stethoscope from "../../../public/images/stethoscope.jpg";

export const metadata: Metadata = pageMeta({ title: "Find a doctor online", description: "Choose a doctor in Ethiopia and see prices and open times for chat, voice or video consultations. Book in two minutes and pay with Telebirr or bank.", path: "/doctors" });

const TYPES = [
  { key: "", label: "All", icon: Stethoscope },
  { key: "chat", label: "Chat", icon: MessageCircle },
  { key: "audio", label: "Voice", icon: Phone },
  { key: "video", label: "Video", icon: Video },
] as const;

const STEPS = [
  { icon: CalendarCheck, title: "Pick a time", text: "Choose chat, voice or video and a free time." },
  { icon: Wallet, title: "Pay", text: "Send with Telebirr or your bank app." },
  { icon: CreditCard, title: "Send receipt", text: "Upload the screenshot. We check it quickly." },
  { icon: Smartphone, title: "Talk", text: "Meet your doctor from your phone." },
];

function href(q: string, type: string) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (type) p.set("type", type);
  const s = p.toString();
  return s ? `/doctors?${s}` : "/doctors";
}

export default async function DoctorsPage(props: PageProps<"/doctors">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const type = typeof sp.type === "string" && ["chat", "audio", "video"].includes(sp.type) ? sp.type : "";
  const all = await listApprovedDoctors();
  const doctors = all.filter((d) =>
    (!q || `${d.profile?.full_name} ${d.specialty}`.toLowerCase().includes(q.toLowerCase())) &&
    (!type || (type === "chat" ? d.offers_chat : type === "audio" ? d.offers_audio : d.offers_video)));
  const online = all.filter((d) => d.is_available).length;

  return (
    <div className="container-page space-y-12 py-6 sm:py-10">
      <DashHero image={stethoscope} eyebrow="Our doctors" title="Find your doctor."
        subtitle={<>Licensed doctors, ready to talk with you by chat, voice or video.{online > 0 && <span className="font-bold text-white"> {online} taking bookings now.</span>}</>}>
        <form role="search" className="flex w-full max-w-xl items-center gap-2 rounded-2xl bg-white p-1.5 shadow-lg shadow-plum-900/30">
          {type && <input type="hidden" name="type" value={type} />}
          <Search size={20} className="ml-3 shrink-0 text-muted" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Search by name or specialty" aria-label="Search doctors"
            className="min-w-0 flex-1 bg-transparent px-1 py-3 text-[17px] text-ink outline-none placeholder:text-muted" />
          <button className="btn-primary min-h-12! px-5!">Search</button>
        </form>
      </DashHero>

      <section aria-label="Doctors">
        <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1 sm:gap-2" role="group" aria-label="Filter by consultation type">
          {TYPES.map(({ key, label, icon: Icon }, i) => {
            const active = type === key;
            return (
              <Link key={key || "all"} href={href(q, key)} aria-current={active ? "true" : undefined} scroll={false}
                className={`chip-in inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-3 text-sm sm:gap-2 sm:px-4 sm:text-[15px] font-bold transition-colors ${active ? "border-plum-700 bg-plum-700 text-white" : "border-line bg-paper text-ink hover:border-plum-200"}`}
                style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
                <Icon size={17} /> {label}
              </Link>
            );
          })}
          <span className="ml-auto hidden text-sm text-muted sm:inline">{doctors.length} {doctors.length === 1 ? "doctor" : "doctors"}</span>
        </div>

        {doctors.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((d, i) => (
              <Reveal key={d.id} delay={i * 90} variant="scale" className="h-full"><DoctorCard doctor={d} /></Reveal>
            ))}
            {/* A friendly tile so one doctor doesn't look lonely on big screens */}
            {doctors.length < 3 && !q && !type && (
              <Reveal delay={doctors.length * 90} variant="scale" className="hidden h-full sm:block">
                <div className="flex h-full flex-col justify-between rounded-[1.75rem] border-2 border-dashed border-plum-200 bg-plum-50/50 p-6">
                  <div>
                    <p className="font-display text-2xl font-semibold text-plum-800">More doctors are joining.</p>
                    <p className="mt-2 text-[15px] text-muted">Are you a licensed doctor in Ethiopia? See patients online and choose your own hours.</p>
                  </div>
                  <Link href="/apply" className="btn-dark mt-6 self-start">Join as a doctor</Link>
                </div>
              </Reveal>
            )}
          </div>
        ) : (
          <EmptyState title={q || type ? "No doctors match" : "No doctors yet"}>
            {q || type ? <Link href="/doctors" className="font-bold text-coral-700 underline">Show all doctors</Link> : "Doctors will appear here once they are approved."}
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="how" className="rounded-[2rem] bg-plum-900 p-6 text-white sm:p-10">
        <Reveal><h2 id="how" className="font-display text-3xl font-semibold text-white sm:text-4xl">Booking takes two minutes.</h2></Reveal>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 110} className="relative">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-coral-600 text-white shadow-lg shadow-black/20">
                <Icon size={26} />
              </span>
              <span aria-hidden className="absolute top-1 left-16 font-display text-5xl font-semibold text-white/10">{i + 1}</span>
              <p className="mt-4 text-lg font-extrabold">{title}</p>
              <p className="mt-1 text-white/75">{text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-label="Why ChaltuCare" className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Licensed doctors", text: "Every doctor is checked before they can see patients.", tone: "bg-sage-50 text-sage-700" },
          { icon: Lock, title: "Private", text: "Only you and your doctor can read your chat. Calls are never recorded.", tone: "bg-plum-50 text-plum-700" },
          { icon: Wallet, title: "Pay the way you know", text: "Telebirr, CBE and other banks. No card needed.", tone: "bg-coral-50 text-coral-700" },
        ].map(({ icon: Icon, title, text, tone }, i) => (
          <Reveal key={title} delay={i * 100} className="card flex gap-4">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={24} /></span>
            <div><p className="font-extrabold">{title}</p><p className="mt-1 text-[15px] text-muted">{text}</p></div>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
