import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { DoctorWithProfile } from "@/lib/types";

export interface Rating { avg_rating: number; review_count: number }

export async function listApprovedDoctors() {
  const supabase = await createClient();
  const [{ data: doctors }, { data: ratings }] = await Promise.all([
    supabase.from("doctors").select("*, profile:profiles(full_name)").eq("status", "approved")
      .order("is_available", { ascending: false }).order("created_at"),
    supabase.from("doctor_ratings").select("*"),
  ]);
  const byDoctor = new Map((ratings ?? []).map((r) => [r.doctor_id as string, r as Rating]));
  return ((doctors ?? []) as DoctorWithProfile[]).map((d) => ({ ...d, rating: byDoctor.get(d.id) ?? null }));
}

export function lowestPrice(d: DoctorWithProfile) {
  const prices = [d.offers_chat && d.price_chat, d.offers_audio && d.price_audio, d.offers_video && d.price_video]
    .filter((p): p is number => typeof p === "number");
  return prices.length ? Math.min(...prices) : null;
}
