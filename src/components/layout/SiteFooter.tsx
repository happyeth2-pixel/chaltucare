import Link from "next/link";
import { Phone } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PLATFORMS, getSocialLinks } from "@/lib/social";

export async function SiteFooter() {
  const links = await getSocialLinks();
  const socials = PLATFORMS.filter((p) => links[p.id]);
  return (
    <footer className="border-t border-line bg-paper">
      <div className="container-page space-y-6 py-8 text-[15px] text-muted">
        <a href="tel:907" className="flex items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-800">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-700 text-white"><Phone size={18} /></span>
          <span>Emergency? Don&apos;t wait. Call <span className="underline">907</span> or go to the nearest hospital.</span>
        </a>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Logo size={28} />
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-2.5" aria-label="Follow us">
              {socials.map((p) => (
                <li key={p.id}>
                  <a href={links[p.id]} target="_blank" rel="noopener noreferrer" aria-label={p.label}
                    className="social-icon grid h-11 w-11 place-items-center rounded-full bg-plum-50 text-plum-700"
                    style={{ "--brand": `#${p.icon.hex}` } as React.CSSProperties}>
                    <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden><path d={p.icon.path} /></svg>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">© {new Date().getFullYear()} ChaltuCare · Online doctor visits in Ethiopia</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/apply" className="hover:text-ink">For doctors</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
