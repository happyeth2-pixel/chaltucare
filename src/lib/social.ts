import "server-only";
import { siFacebook, siInstagram, siTelegram, siTiktok, siWhatsapp, siX, siYoutube } from "simple-icons";
import { createClient } from "@/lib/supabase/server";

/** Platforms the admin can link to, in the order they show in the footer. */
export const PLATFORMS = [
  { id: "facebook", label: "Facebook", icon: siFacebook, example: "https://facebook.com/yourpage" },
  { id: "tiktok", label: "TikTok", icon: siTiktok, example: "https://tiktok.com/@yourname" },
  { id: "telegram", label: "Telegram", icon: siTelegram, example: "https://t.me/yourchannel" },
  { id: "instagram", label: "Instagram", icon: siInstagram, example: "https://instagram.com/yourname" },
  { id: "youtube", label: "YouTube", icon: siYoutube, example: "https://youtube.com/@yourchannel" },
  { id: "whatsapp", label: "WhatsApp", icon: siWhatsapp, example: "https://wa.me/2519XXXXXXXX" },
  { id: "x", label: "X (Twitter)", icon: siX, example: "https://x.com/yourname" },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];

export async function getSocialLinks(): Promise<Partial<Record<PlatformId, string>>> {
  const supabase = await createClient();
  const { data } = await supabase.from("social_links").select("platform, url");
  return Object.fromEntries((data ?? []).map((r) => [r.platform, r.url]));
}
