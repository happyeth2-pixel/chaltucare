import "server-only";
import { createClient as createSupabase } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/** Public address of the site, without a trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.chaltucare.com").replace(/\/+$/, "");

export const SITE_NAME = "ChaltuCare";
export const SITE_DESCRIPTION =
  "See a doctor online in Ethiopia. Private chat, voice or video with Dr. Chaltu Regassa, gynecologist with 15+ years of experience. Pay with Telebirr or bank — no travel, no waiting room.";

/** Anonymous Supabase client for public data (sitemap, metadata). No cookies, so it works anywhere. */
export function publicClient() {
  return createSupabase(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
}

/** Safe JSON-LD for a <script type="application/ld+json"> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Complete metadata for a public page: title, description, canonical link and share-card tags. */
export function pageMeta({ title, description, path, type = "website", absoluteTitle = false }:
  { title: string; description: string; path: string; type?: "website" | "profile"; absoluteTitle?: boolean }) {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: SITE_NAME, locale: "en_US", url: path, title, description },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}
