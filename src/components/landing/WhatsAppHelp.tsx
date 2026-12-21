import { siWhatsapp } from "simple-icons";

/** Help line for people who find the site hard to use: they can message the team on WhatsApp instead. */
export const WHATSAPP_NUMBER = "252637091735";
export const WHATSAPP_DISPLAY = "+252 63 709 1735";
const href = `https://wa.me/${WHATSAPP_NUMBER}`;

function WaIcon({ size }: { size: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden><path d={siWhatsapp.path} /></svg>;
}

/** A line under the hero buttons: question, then the number as a tappable link. */
export function WhatsAppHelpLine({ question, cta }: { question: string; cta: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="mt-5 flex w-full items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 sm:inline-flex sm:w-auto text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/15">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"><WaIcon size={24} /></span>
      <span className="text-left leading-snug">
        <span className="block text-[15px] text-white/80">{question}</span>
        <span className="block font-bold">{cta}<span className="hidden sm:inline"> · </span><span dir="ltr" className="block whitespace-nowrap sm:inline">{WHATSAPP_DISPLAY}</span></span>
      </span>
    </a>
  );
}

/** Round green button that stays in the corner of the home page. */
export function WhatsAppFloat({ label }: { label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
      className="wa-float fixed right-4 bottom-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 transition-transform hover:scale-105 active:scale-95 sm:right-6 sm:bottom-6">
      <WaIcon size={30} />
    </a>
  );
}
