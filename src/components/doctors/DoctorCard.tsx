import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageCircle, Phone, Star, Video } from "lucide-react";
import { fmt } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dict/en";
import { Money } from "@/components/ui/Money";
import { type Rating } from "@/lib/data/doctors";
import type { DoctorWithProfile } from "@/lib/types";
import { Flower } from "@/components/brand/Logo";

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("") || "Dr";
}

export function DoctorCard({ doctor, t }: { doctor: DoctorWithProfile & { rating: Rating | null }; t: Dict }) {
  const name = doctor.profile?.full_name ?? "";
  const modes = [
    doctor.offers_chat && { key: "chat", label: t.consult.chatShort, icon: MessageCircle, price: doctor.price_chat, tone: "bg-plum-50 text-plum-700" },
    doctor.offers_audio && { key: "audio", label: t.consult.audioShort, icon: Phone, price: doctor.price_audio, tone: "bg-sage-50 text-sage-700" },
    doctor.offers_video && { key: "video", label: t.consult.videoShort, icon: Video, price: doctor.price_video, tone: "bg-coral-50 text-coral-700" },
  ].filter((m): m is Exclude<typeof m, false> => Boolean(m));

  return (
    <Link href={`/doctors/${doctor.id}`}
      className="doc-card group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-paper shadow-[0_10px_30px_-18px_rgb(86_42_75/0.35)]">
      {/* colour band with a slowly turning flower */}
      <div className="relative h-24 overflow-hidden bg-gradient-to-br from-plum-700 via-plum-600 to-coral-400">
        <div aria-hidden className="absolute -top-8 -right-8 opacity-30" style={{ animation: "spin-slow 40s linear infinite" }}>
          <Flower size={130} colors={["#fff", "#f0bcb2", "#fff", "#f0bcb2", "#fff"]} />
        </div>
        <span className={`absolute top-3 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${doctor.is_available ? "bg-white/95 text-sage-700" : "bg-white/70 text-muted"}`}>
          <span className={`h-2 w-2 rounded-full ${doctor.is_available ? "live-dot bg-sage-600" : "bg-gray-400"}`} />
          {doctor.is_available ? t.doctors.taking : t.doctors.notTaking}
        </span>
      </div>

      <div className="relative -mt-11 flex flex-1 flex-col px-5 pb-5">
        <div className="flex items-end gap-3">
          <div className="grid h-22 w-22 shrink-0 place-items-center rounded-full border-4 border-paper bg-gradient-to-br from-coral-100 to-plum-100 font-display text-3xl font-semibold text-plum-700 shadow-md transition-transform duration-300 group-hover:scale-105">
            {initials(name)}
          </div>
          {doctor.rating && (
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-800">
              <Star size={14} className="fill-amber-400 text-amber-400" /> {doctor.rating.avg_rating}
              <span className="font-normal text-amber-700">({doctor.rating.review_count})</span>
            </span>
          )}
        </div>

        <p className="mt-3 flex items-center gap-1.5 font-display text-2xl leading-tight font-semibold text-ink">
          {fmt(t.common.dr, { name })} <BadgeCheck size={20} className="shrink-0 text-sage-600" aria-label={t.doctors.verified} />
        </p>
        <p className="text-[15px] font-semibold text-coral-700">{doctor.specialty}</p>
        <p className="mt-1 text-sm text-muted">{fmt(t.common.yearsExp, { n: doctor.years_experience })}</p>
        {doctor.bio && <p className="mt-3 line-clamp-2 text-[15px] text-ink/80">{doctor.bio}</p>}

        <div className="mt-4 grid grid-cols-3 gap-2">
          {modes.map(({ key, label, icon: Icon, price, tone }) => (
            <div key={key} className={`rounded-2xl px-2 py-2.5 text-center ${tone}`}>
              <Icon size={18} className="mx-auto" />
              <p className="mt-1 text-xs font-bold">{label}</p>
              <Money birr={price} layout="stack" className="text-[13px] font-extrabold text-ink" usdClassName="text-[13px]" />
            </div>
          ))}
        </div>

        <span className="btn-primary mt-5 w-full justify-center">
          {t.doctors.bookNow} <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
