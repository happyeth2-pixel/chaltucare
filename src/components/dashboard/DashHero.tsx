import Image, { type StaticImageData } from "next/image";
import { Flower, Petal } from "@/components/brand/Logo";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dict/en";

/** Photo banner at the top of every dashboard: greeting, date and the main buttons. */
export function DashHero({ image, eyebrow, title, subtitle, children, position = "center" }: {
  image: StaticImageData; eyebrow: string; title: React.ReactNode; subtitle?: React.ReactNode;
  children?: React.ReactNode; position?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-plum-900 text-white shadow-xl shadow-plum-900/15">
      <Image src={image} alt="" fill priority placeholder="blur" quality={60} sizes="(min-width: 1024px) 1100px, 100vw"
        className="hero-zoom -z-20 object-cover" style={{ objectPosition: position }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-plum-900/95 via-plum-900/80 to-plum-900/30" />
      <div aria-hidden className="pointer-events-none absolute -top-6 -right-6 opacity-90" style={{ animation: "spin-slow 30s linear infinite" }}>
        <Flower size={110} colors={["#d6786e", "#e49a8e", "#f0bcb2", "#d6786e", "#e49a8e"]} />
      </div>
      <div aria-hidden className="pointer-events-none absolute right-24 bottom-6 hidden sm:block" style={{ animation: "float 5s ease-in-out infinite", "--r": "30deg" } as React.CSSProperties}>
        <Petal color="#7aa88c" size={22} />
      </div>
      <div aria-hidden className="pointer-events-none absolute right-10 bottom-16" style={{ animation: "float 6s ease-in-out -2s infinite", "--r": "-40deg" } as React.CSSProperties}>
        <Petal color="#f0bcb2" size={16} />
      </div>
      <div className="relative p-6 pt-8 sm:p-10">
        <p className="text-sm font-bold tracking-[0.18em] text-coral-200 uppercase" style={{ animation: "rise .8s var(--ease-out-soft) both" }}>{eyebrow}</p>
        <h1 className="mt-2 max-w-xl font-display text-[2.6rem] leading-[1.02] font-semibold text-white sm:text-6xl">
          <span className="rise-word"><span style={{ "--d": "120ms" } as React.CSSProperties}>{title}</span></span>
        </h1>
        {subtitle && <div className="mt-3 max-w-lg text-lg text-white/80" style={{ animation: "rise .8s var(--ease-out-soft) .3s both" }}>{subtitle}</div>}
        {children && <div className="mt-6 flex flex-wrap gap-2.5" style={{ animation: "rise .8s var(--ease-out-soft) .45s both" }}>{children}</div>}
      </div>
    </section>
  );
}

/** "Good morning" etc. in Addis Ababa time. */
export function greeting(t: Dict) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Addis_Ababa" }).format(new Date()));
  return h < 12 ? t.greeting.morning : h < 17 ? t.greeting.afternoon : t.greeting.evening;
}

export function todayLabel(locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Addis_Ababa" }).format(new Date());
}
