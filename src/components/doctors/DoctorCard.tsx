import Link from "next/link";
import { formatBirr } from "@/lib/format";
import { lowestPrice, type Rating } from "@/lib/data/doctors";
import type { DoctorWithProfile } from "@/lib/types";

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("") || "Dr";
}

export function DoctorCard({ doctor }: { doctor: DoctorWithProfile & { rating: Rating | null } }) {
  const price = lowestPrice(doctor);
  const modes = [doctor.offers_chat && "Chat", doctor.offers_audio && "Voice", doctor.offers_video && "Video"].filter(Boolean);
  return (
    <Link href={`/doctors/${doctor.id}`} className="card flex flex-col gap-4 transition hover:border-brand-200 hover:shadow-md">
      <div className="flex items-center gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
          {initials(doctor.profile?.full_name ?? "")}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">Dr. {doctor.profile?.full_name}</p>
          <p className="text-muted">{doctor.specialty}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {modes.map((m) => <span key={String(m)} className="rounded-full bg-canvas px-2.5 py-1">{m}</span>)}
        <span className="rounded-full bg-canvas px-2.5 py-1">{doctor.years_experience} yrs experience</span>
        {doctor.rating && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">★ {doctor.rating.avg_rating} ({doctor.rating.review_count})</span>}
      </div>
      <div className="mt-auto flex items-center justify-between">
        <span className={doctor.is_available ? "text-sm font-medium text-green-700" : "text-sm text-muted"}>
          {doctor.is_available ? "Taking bookings" : "Not available now"}
        </span>
        {price != null && <span className="font-semibold">from {formatBirr(price)}</span>}
      </div>
    </Link>
  );
}
