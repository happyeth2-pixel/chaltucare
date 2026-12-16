"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/format";
import type { ActionState } from "@/lib/types";

async function currentUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

const applySchema = z.object({
  specialty: z.string().trim().min(2, "Enter your specialty").max(100),
  license_number: z.string().trim().min(2, "Enter your license number").max(60),
  years_experience: z.coerce.number().int().min(0).max(80),
  qualifications: z.string().trim().max(2000).default(""),
  bio: z.string().trim().max(2000).default(""),
});

export async function applyAsDoctor(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = applySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const { supabase } = await currentUserId();
  const { error } = await supabase.rpc("apply_as_doctor", {
    p_specialty: d.specialty, p_bio: d.bio, p_qualifications: d.qualifications, p_license: d.license_number, p_years: d.years_experience,
  });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/apply");
  return { ok: "Application sent! An administrator will check your license and approve your profile." };
}

const checkbox = z.preprocess((v) => v === "on", z.boolean());
const settingsSchema = z.object({
  specialty: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(2000),
  qualifications: z.string().trim().max(2000),
  years_experience: z.coerce.number().int().min(0).max(80),
  offers_chat: checkbox, offers_audio: checkbox, offers_video: checkbox,
  price_chat: z.coerce.number().int().min(0).max(100000),
  price_audio: z.coerce.number().int().min(0).max(100000),
  price_video: z.coerce.number().int().min(0).max(100000),
  slot_minutes: z.coerce.number().refine((n) => [15, 20, 30, 45, 60].includes(n), "Choose a consultation length"),
});

export async function saveDoctorSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const raw = Object.fromEntries(formData);
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!parsed.data.offers_chat && !parsed.data.offers_audio && !parsed.data.offers_video) {
    return { error: "Offer at least one type of consultation" };
  }
  const { supabase, userId } = await currentUserId();
  const { error } = await supabase.from("doctors").update(parsed.data).eq("id", userId);
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/doctor/settings");
  return { ok: "Saved" };
}

const windowSchema = z.array(z.object({
  weekday: z.number().int().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
})).max(50);

export async function saveAvailability(_: ActionState, formData: FormData): Promise<ActionState> {
  let windows;
  try {
    windows = windowSchema.parse(JSON.parse(String(formData.get("windows") ?? "[]")));
  } catch {
    return { error: "Check the hours you entered" };
  }
  if (windows.some((w) => w.end_time <= w.start_time)) return { error: "Each end time must be after its start time" };
  const { supabase, userId } = await currentUserId();
  // Replace all windows (small set; simplest correct approach).
  const del = await supabase.from("doctor_availability").delete().eq("doctor_id", userId);
  if (del.error) return { error: friendlyError(del.error.message) };
  if (windows.length) {
    const { error } = await supabase.from("doctor_availability").insert(windows.map((w) => ({ ...w, doctor_id: userId })));
    if (error) return { error: friendlyError(error.message) };
  }
  revalidatePath("/doctor/settings");
  return { ok: "Working hours saved" };
}

export async function setAvailable(available: boolean) {
  const { supabase, userId } = await currentUserId();
  await supabase.from("doctors").update({ is_available: available }).eq("id", userId);
  revalidatePath("/doctor");
}
