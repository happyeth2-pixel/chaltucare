import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, Baby, CalendarHeart, HeartHandshake, Lock, MessageCircle, Phone, PhoneCall,
  ShieldCheck, Sparkles, Stethoscope, Upload, Video, Wallet, Flower2, Microscope, Users, FileQuestion,
} from "lucide-react";
import mark from "../../public/brand/mark.png";
import heroImg from "../../public/images/woman-call.jpg";
import pregnant from "../../public/images/pregnant.jpg";
import motherNewborn from "../../public/images/mother-newborn.jpg";
import motherBaby from "../../public/images/mother-baby.jpg";
import stethoscope from "../../public/images/stethoscope.jpg";
import addis from "../../public/images/addis.jpg";
import { listApprovedDoctors } from "@/lib/data/doctors";
import { formatBirr } from "@/lib/format";
import { ScrollVine } from "@/components/landing/ScrollVine";
import { FloatingPetals } from "@/components/landing/FloatingPetals";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { CountUp } from "@/components/motion/CountUp";
import { Petal } from "@/components/brand/Logo";
import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, jsonLd, pageMeta } from "@/lib/site";
import { getSocialLinks } from "@/lib/social";

export const metadata: Metadata = pageMeta({ title: "ChaltuCare — Online Doctor & Gynecologist in Ethiopia", description: SITE_DESCRIPTION, path: "/", absoluteTitle: true });

const FAQ = [
  { q: "Who can use ChaltuCare?", a: "Anyone in Ethiopia with a phone — women, men and couples. Dr. Chaltu is a gynecologist, so most people ask about pregnancy, periods, family planning, fertility, infections and menopause." },
  { q: "How do I pay?", a: "After you book, send the amount shown with Telebirr or a bank transfer, then upload a screenshot of the receipt. The transaction ID is optional. We check it and you get a message when it is approved." },
  { q: "Is my conversation private?", a: "Yes. Only you and your doctor can read your messages, calls are not recorded, and your payment screenshot is only seen by our team." },
  { q: "What do I need for a video call?", a: "A smartphone with internet. Allow the camera and microphone when your phone asks. A voice call uses less data if your network is slow." },
  { q: "What if I miss the call?", a: "You will see a missed-call notification, and the doctor can call again. You can also write in the chat at any time once your visit is confirmed." },
  { q: "Can I cancel?", a: "You can cancel yourself before your payment is approved. After that, message the doctor or contact support." },
  { q: "Is ChaltuCare for emergencies?", a: "No. In an emergency call 907 or go to the nearest hospital straight away." },
];

const TOPICS = [
  { icon: Baby, title: "Pregnancy", text: "Before, during and after pregnancy." },
  { icon: CalendarHeart, title: "Periods & pain", text: "Irregular, heavy or painful periods." },
  { icon: ShieldCheck, title: "Family planning", text: "Choosing the right method for you." },
  { icon: Users, title: "Fertility for couples", text: "Trying for a baby? Come together." },
  { icon: Microscope, title: "Infections", text: "Discharge, itching, burning or unusual signs." },
  { icon: Flower2, title: "Menopause", text: "Hot flushes, sleep, mood and body changes." },
  { icon: HeartHandshake, title: "Counseling", text: "Someone to listen, without judging you." },
  { icon: FileQuestion, title: "Second opinion", text: "Not sure about a result? Ask again." },
];

const STEPS = [
  { icon: Stethoscope, title: "Pick a time", text: "Choose chat, voice or video and a time that suits you." },
  { icon: Wallet, title: "Pay with Telebirr or bank", text: "Send the amount shown, like you always do." },
  { icon: Upload, title: "Send the screenshot", text: "Take a photo of the receipt and upload it. We check it quickly." },
  { icon: Sparkles, title: "Talk to your doctor", text: "Your phone rings at your time. Just press Answer." },
];

export default async function Home() {
  const [doctors, social] = await Promise.all([listApprovedDoctors(), getSocialLinks()]);
  const dr = doctors.find((d) => /chaltu/i.test(d.profile?.full_name ?? "")) ?? doctors[0];
  const bookHref = dr ? `/doctors/${dr.id}` : "/doctors";
  const modes = dr ? [
    dr.offers_chat && { icon: MessageCircle, label: "Chat", text: "Write messages and send photos.", price: dr.price_chat },
    dr.offers_audio && { icon: Phone, label: "Voice call", text: "Talk like a normal phone call.", price: dr.price_audio },
    dr.offers_video && { icon: Video, label: "Video call", text: "See each other face to face.", price: dr.price_video },
  ].filter(Boolean) as { icon: typeof Phone; label: string; text: string; price: number }[] : [];

  const structured = [
    {
      "@context": "https://schema.org", "@type": "MedicalOrganization", "@id": `${SITE_URL}/#org`,
      name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon.png`, description: SITE_DESCRIPTION,
      medicalSpecialty: "Gynecologic", areaServed: { "@type": "Country", name: "Ethiopia" },
      address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET" },
      sameAs: Object.values(social),
      ...(dr ? { employee: { "@type": "Physician", name: `Dr. ${dr.profile?.full_name ?? ""}`, url: `${SITE_URL}/doctors/${dr.id}` } } : {}),
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` } },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      {/* ── Hero: full-screen photo, big words ── */}
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-plum-900 text-white">
        <Parallax speed={0.3} className="absolute inset-x-0 -top-[12%] -bottom-[12%] -z-20">
          <Image src={heroImg} alt="" fill priority placeholder="blur" quality={70} sizes="100vw"
            className="hero-zoom object-cover object-[38%_center]" />
        </Parallax>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-plum-900 via-plum-900/75 to-plum-900/5" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-plum-900/60 to-transparent" />
        <FloatingPetals />

        <div className="container-page relative pt-40 pb-16 sm:pb-24">
          <h1 className="max-w-4xl font-display text-[3.35rem] leading-[0.98] font-semibold text-white sm:text-7xl lg:text-[6.5rem]">
            <span className="rise-word"><span style={{ "--d": "100ms" } as React.CSSProperties}>Talk to a</span></span>{" "}
            <span className="rise-word"><span style={{ "--d": "220ms" } as React.CSSProperties}>doctor</span></span>{" "}
            <span className="rise-word"><span style={{ "--d": "360ms" } as React.CSSProperties} className="text-coral-200 italic">from your phone.</span></span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl" style={{ animation: "rise .9s var(--ease-out-soft) .55s both" }}>
            Private chat, voice or video with <strong className="text-white">Dr. Chaltu Regassa</strong>, gynecologist with
            more than 15 years of experience. No travel. No waiting room.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row" style={{ animation: "rise .9s var(--ease-out-soft) .7s both" }}>
            <Link href={bookHref} className="btn-primary btn-lg">Book a visit <ArrowRight size={20} /></Link>
            <a href="#how" className="btn btn-lg border-2 border-white/40 text-white hover:bg-white/10">How it works</a>
          </div>
        </div>

        <a href="#doctor" aria-label="Scroll down" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-white/70 sm:block">
          <ArrowDown size={26} style={{ animation: "nudge 1.8s ease-in-out infinite" }} />
        </a>
      </section>

      {/* ── Numbers ── */}
      <section className="relative z-10 border-b border-line bg-paper">
        <dl className="container-page grid grid-cols-2 gap-y-6 py-8 sm:grid-cols-4 sm:py-10">
          {[
            { n: 15, s: "+", l: "Years of experience" },
            { n: modes.length || 3, s: "", l: "Ways to talk" },
            { n: 2, s: " min", l: "To book a visit" },
            { n: 0, s: " km", l: "To travel" },
          ].map((x, i) => (
            <Reveal key={x.l} delay={i * 80} className="text-center sm:text-left">
              <dt className="sr-only">{x.l}</dt>
              <dd className="font-display text-5xl font-semibold text-plum-700 sm:text-6xl"><CountUp to={x.n} suffix={x.s} /></dd>
              <dd className="mt-1 text-[15px] font-bold text-muted">{x.l}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <ScrollVine>
        {/* ── Meet the doctor ── */}
        <section id="doctor" className="container-page scroll-mt-20 pt-16 pl-16 sm:pt-24 sm:pl-24" data-vine-node>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <Reveal variant="curtain" className="relative aspect-[4/3] rounded-[1.75rem] lg:aspect-[4/5]">
              <Parallax speed={0.08} className="absolute inset-x-0 -inset-y-[8%]">
                <Image src={stethoscope} alt="" fill placeholder="blur" quality={65} sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
              </Parallax>
            </Reveal>
            <Reveal delay={120} className="card relative -mt-16 ml-4 p-6 sm:p-8 lg:mt-0 lg:-ml-24">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
                  <div className="absolute inset-0 rounded-full bg-plum-700" />
                  <div className="absolute inset-0 grid place-items-center font-display text-3xl font-semibold text-white italic sm:text-4xl">CR</div>
                  <Petal color="#d6786e" size={22} className="absolute -top-2 -right-1 rotate-[30deg]" />
                </div>
                <div>
                  <p className="text-sm font-bold tracking-[0.18em] text-coral-600 uppercase">Your doctor</p>
                  <h2 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">Dr. Chaltu Regassa</h2>
                </div>
              </div>
              <p className="mt-4 text-lg font-bold text-muted">Gynecologist · 15+ years of experience</p>
              {dr?.bio && <p className="mt-3 text-[17px] leading-relaxed">{dr.bio}</p>}
              <Link href={bookHref} className="btn-dark btn-lg mt-6 w-full sm:w-auto">See open times <ArrowRight size={18} /></Link>
            </Reveal>
          </div>
        </section>

        {/* ── For everyone: photo collage ── */}
        <section className="container-page pt-24 pl-16 sm:pt-32 sm:pl-24" data-vine-node>
          <Reveal>
            <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">Care for <span className="text-coral-600 italic">everyone.</span></h2>
            <p className="mt-3 max-w-2xl text-lg text-muted sm:text-xl">Mothers-to-be, new mothers, couples and families — from Addis to the smallest town. If you have a phone, you can see a doctor.</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-3 gap-2.5 sm:gap-5">
            {[
              { img: pregnant, speed: 0.05, cls: "" },
              { img: motherNewborn, speed: -0.06, cls: "mt-10 sm:mt-20" },
              { img: motherBaby, speed: 0.08, cls: "" },
            ].map((p, i) => (
              <Reveal key={i} variant="curtain" delay={i * 140} className={`relative aspect-[3/4.6] rounded-[1.25rem] sm:rounded-[1.75rem] ${p.cls}`}>
                <Parallax speed={p.speed} className="absolute inset-x-0 -inset-y-[10%]">
                  <Image src={p.img} alt="" fill placeholder="blur" quality={65} sizes="(min-width: 1024px) 360px, 33vw" className="object-cover" />
                </Parallax>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Topics, with a moving ribbon ── */}
        <section className="pt-24 sm:pt-32" data-vine-node>
          <div className="container-page pl-16 sm:pl-24">
            <Reveal>
              <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">What you can ask about</h2>
              <p className="mt-3 text-lg text-muted sm:text-xl">Anything about your body and your health. No question is too small.</p>
            </Reveal>
          </div>
          <div aria-hidden className="mt-8 overflow-hidden border-y border-line bg-plum-700 py-4 text-white">
            <div className="marquee">
              {[0, 1].map((k) => (
                <span key={k} className="flex shrink-0 items-center font-display text-3xl italic sm:text-4xl">
                  {TOPICS.map((t) => (
                    <span key={t.title} className="flex items-center">
                      <span className="px-6">{t.title}</span>
                      <Petal color="#d6786e" size={16} className="rotate-45" />
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
          <ul className="container-page mt-8 grid grid-cols-2 gap-3 pl-16 sm:gap-4 sm:pl-24 lg:grid-cols-4">
            {TOPICS.map((t, i) => (
              <Reveal as="li" key={t.title} delay={(i % 4) * 70} variant="scale" className="card p-4 sm:p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-coral-50 text-coral-600"><t.icon size={24} /></span>
                <p className="mt-3 text-lg font-extrabold leading-tight">{t.title}</p>
                <p className="mt-1 text-[15px] leading-snug text-muted">{t.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* ── How it works ── */}
        <section id="how" className="container-page scroll-mt-20 pt-24 pl-16 sm:pt-32 sm:pl-24" data-vine-node>
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <Reveal>
                <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">How it works</h2>
                <p className="mt-3 text-lg text-muted sm:text-xl">Four easy steps. If you can use Telebirr, you can use ChaltuCare.</p>
              </Reveal>
              {/* A pretend incoming call: this is what you will see */}
              <Reveal delay={150} variant="scale" className="mt-8 overflow-hidden rounded-[1.75rem] bg-plum-900 p-6 text-white shadow-xl shadow-plum-900/20">
                <p className="text-sm font-bold tracking-[0.18em] text-coral-200 uppercase">At your time</p>
                <div className="mt-4 flex items-center gap-4">
                  <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-plum-700 font-display text-2xl italic">
                    CR
                    <span className="absolute inset-0 rounded-full ring-2 ring-coral-400" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />
                  </span>
                  <div>
                    <p className="text-xl font-extrabold">Dr. Chaltu Regassa</p>
                    <p className="text-white/70">is calling you…</p>
                  </div>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-sage-600 py-3.5 text-lg font-extrabold">
                    <PhoneCall size={20} style={{ animation: "ring-shake 1.4s ease-in-out infinite" }} /> Answer
                  </span>
                </div>
              </Reveal>
            </div>
            <ol className="relative space-y-4">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 100} variant="left" className="card flex items-start gap-4 p-5 sm:p-6">
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-plum-700 text-white">
                    <s.icon size={24} />
                    <span className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-coral-400 text-sm font-extrabold text-white ring-4 ring-paper">{i + 1}</span>
                  </span>
                  <div>
                    <p className="text-lg font-extrabold sm:text-xl">{s.title}</p>
                    <p className="mt-0.5 text-[16px] leading-snug text-muted">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Ways to talk ── */}
        {modes.length > 0 && (
          <section className="container-page pt-24 pl-16 sm:pt-32 sm:pl-24" data-vine-node>
            <Reveal><h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">Choose how to talk</h2></Reveal>
            <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
              {modes.map((m, i) => (
                <Reveal key={m.label} delay={i * 100} variant="scale">
                  <Link href={bookHref} className="card flex h-full items-center gap-4 p-5 transition-transform hover:-translate-y-1 active:scale-[0.98] sm:flex-col sm:items-start sm:p-7">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sage-50 text-sage-700"><m.icon size={26} /></span>
                    <span className="flex-1">
                      <span className="block text-xl font-extrabold">{m.label}</span>
                      <span className="block text-[15px] text-muted">{m.text}</span>
                    </span>
                    <span className="text-xl font-extrabold whitespace-nowrap text-coral-600 sm:text-2xl">{formatBirr(m.price)}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ── Questions ── */}
        <section id="faq" className="container-page scroll-mt-20 pt-24 pl-16 sm:pt-32 sm:pl-24" data-vine-node>
          <Reveal><h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">Questions people ask</h2></Reveal>
          <div className="mt-8 space-y-3">
            {FAQ.map((f, i) => (
              <Reveal key={f.q} delay={i * 60}>
                <details className="faq card group p-0">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-5 text-lg font-extrabold sm:p-6">
                    <span className="flex-1">{f.q}</span>
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral-50 text-xl text-coral-600 transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-5 pb-5 text-[17px] leading-relaxed text-muted sm:px-6 sm:pb-6">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Privacy ── */}
        <section className="container-page pt-24 pl-16 sm:pt-32 sm:pl-24" data-vine-node>
          <Reveal variant="scale" className="relative overflow-hidden rounded-[2rem] bg-plum-700 p-7 text-white sm:p-12">
            <Parallax speed={-0.12} className="absolute -right-10 -bottom-16 opacity-20">
              <Image src={mark} alt="" width={260} height={260} />
            </Parallax>
            <Lock size={32} className="text-coral-200" />
            <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-semibold text-white sm:text-5xl">What you say stays between you and your doctor.</h2>
            <ul className="mt-8 grid gap-4 text-[17px] text-plum-100 sm:grid-cols-3">
              <li className="border-l-2 border-coral-400 pl-4">Only you and your doctor can read your messages.</li>
              <li className="border-l-2 border-coral-400 pl-4">Calls are not recorded.</li>
              <li className="border-l-2 border-coral-400 pl-4">Your payment screenshot is only seen by our team.</li>
            </ul>
          </Reveal>
        </section>

        {/* ── Final call to action over Addis ── */}
        <section className="relative isolate mt-24 overflow-hidden bg-plum-900 text-white sm:mt-32" data-vine-node>
          <Parallax speed={0.22} className="absolute inset-x-0 -top-[20%] -bottom-[20%] -z-20">
            <Image src={addis} alt="" fill placeholder="blur" quality={60} sizes="100vw" className="object-cover" />
          </Parallax>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-plum-900 via-plum-900/80 to-plum-900/40" />
          <div className="container-page py-28 pl-16 text-center sm:py-40 sm:pl-24">
            <Reveal>
              <p className="text-sm font-bold tracking-[0.2em] text-coral-200 uppercase">Made in Addis Ababa · For all of Ethiopia</p>
              <h2 className="mt-4 font-display text-5xl leading-[1.02] font-semibold text-white sm:text-7xl">Ready when <span className="text-coral-200 italic">you are.</span></h2>
              <p className="mt-4 text-lg text-white/80 sm:text-xl">Booking takes about two minutes.</p>
              <Link href={bookHref} className="btn-primary btn-lg mt-9 w-full sm:w-auto">Book a visit <ArrowRight size={20} /></Link>
            </Reveal>
          </div>
        </section>
      </ScrollVine>
    </>
  );
}
