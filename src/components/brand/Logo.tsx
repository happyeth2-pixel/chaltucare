import Image from "next/image";
import mark from "../../../public/brand/mark.png";

/** The flower mark plus the "chaltucare" wordmark set in live text (crisp at any size). */
export function Logo({ size = 36, showText = true, className = "" }: { size?: number; showText?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image src={mark} alt={showText ? "" : "ChaltuCare"} width={size} height={size} priority className="shrink-0" />
      {showText && (
        <span className="text-[22px] font-extrabold lowercase leading-none tracking-tight">
          <span className="text-plum-700">chaltu</span><span className="text-coral-400">care</span>
        </span>
      )}
    </span>
  );
}

/** A five-petal flower drawn in SVG — used for decoration and the scroll vine. */
export function Flower({ size = 24, colors = ["#d6786e", "#562a4b", "#7aa88c", "#e49a8e", "#9a6189"], className = "" }:
  { size?: number; colors?: string[]; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" className={className} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d="M0 0C-3.2-2.6-3.6-7.2 0-10.6 3.6-7.2 3.2-2.6 0 0Z" fill={colors[i % colors.length]} transform={`rotate(${i * 72})`} opacity={0.92} />
      ))}
      <circle r="2" fill="#fffdfa" />
    </svg>
  );
}

/** A single petal (logo-like teardrop). */
export function Petal({ color = "#d6786e", size = 22, className = "", style }:
  { color?: string; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="-10 -13 20 26" className={className} style={style} aria-hidden>
      <path d="M0 12C-7 7-9 0-6-6-4-10 0-12 0-12 0-12 4-10 6-6 9 0 7 7 0 12Z" fill={color} />
    </svg>
  );
}
