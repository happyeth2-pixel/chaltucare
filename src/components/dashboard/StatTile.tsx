import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";

const TONES = {
  coral: "bg-coral-50 text-coral-600",
  plum: "bg-plum-50 text-plum-700",
  sage: "bg-sage-50 text-sage-700",
  amber: "bg-amber-100 text-amber-700",
} as const;

/** A big number with an icon. Counts up when it appears; glows when it needs attention. */
export function StatTile({ icon: Icon, label, value, suffix = "", href, tone = "plum", urgent = false, delay = 0 }: {
  icon: LucideIcon; label: string; value: number; suffix?: string; href?: string;
  tone?: keyof typeof TONES; urgent?: boolean; delay?: number;
}) {
  const body = (
    <div className={`card group relative h-full overflow-hidden p-5 transition-transform duration-300 ${href ? "hover:-translate-y-1 active:scale-[0.98]" : ""} ${urgent ? "ring-2 ring-amber-300" : ""}`}>
      <div aria-hidden className="absolute -right-8 -bottom-10 h-28 w-28 rounded-full bg-gradient-to-br from-coral-50 to-plum-50 transition-transform duration-500 group-hover:scale-125" />
      <div className="relative flex items-start justify-between">
        <span className={`relative grid h-12 w-12 place-items-center rounded-2xl ${urgent ? TONES.amber : TONES[tone]}`}>
          <Icon size={22} />
          {urgent && <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-amber-500 ring-2 ring-paper"><span className="absolute inset-0 rounded-full bg-amber-500" style={{ animation: "pulse-ring 1.4s ease-out infinite" }} /></span>}
        </span>
        {href && <ArrowUpRight size={20} className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
      </div>
      <p className="relative mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl"><CountUp to={value} suffix={suffix} ms={1100} /></p>
      <p className="relative mt-1 text-[15px] font-bold text-muted">{label}</p>
    </div>
  );
  return (
    <Reveal delay={delay} variant="scale" className="h-full">
      {href ? <Link href={href} className="block h-full">{body}</Link> : body}
    </Reveal>
  );
}
