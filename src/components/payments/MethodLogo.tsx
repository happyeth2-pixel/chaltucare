import { env } from "@/lib/env";

/** Public address of an uploaded payment logo. */
export function logoUrl(path: string) {
  return `${env.supabaseUrl}/storage/v1/object/public/public-assets/${path}`;
}

/** The payment method's logo, or its first letter in a coloured circle when there is none. */
export function MethodLogo({ name, logoPath, size = 40 }: { name: string; logoPath?: string | null; size?: number }) {
  if (logoPath) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl(logoPath)} alt="" width={size} height={size} loading="lazy" decoding="async"
        className="shrink-0 rounded-xl border border-line bg-white object-contain p-0.5" style={{ width: size, height: size }} />
    );
  }
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-xl bg-plum-100 font-extrabold text-plum-700"
      style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
