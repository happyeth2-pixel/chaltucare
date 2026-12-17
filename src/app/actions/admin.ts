"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/format";
import type { ActionState } from "@/lib/types";

export async function setDoctor(_: ActionState, formData: FormData): Promise<ActionState> {
  const doctorId = String(formData.get("doctor_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["pending", "approved", "suspended"].includes(status)) return { error: "Invalid status" };
  const canVerify = formData.get("can_verify") === "on";
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_doctor", { p_doctor: doctorId, p_status: status, p_can_verify: canVerify });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/admin/doctors");
  return { ok: "Saved" };
}

const methodSchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, "Enter a name, e.g. Telebirr").max(60),
  account_name: z.string().trim().min(2, "Enter the account name").max(120),
  account_number: z.string().trim().min(3, "Enter the account number").max(60),
  instructions: z.string().trim().max(1000).default(""),
  sort_order: z.coerce.number().int().min(0).max(100).default(0),
  is_active: z.preprocess((v) => v === "on", z.boolean()),
});

export async function savePaymentMethod(_: ActionState, formData: FormData): Promise<ActionState> {
  const raw = Object.fromEntries(formData);
  if (raw.id === "") delete raw.id;
  const parsed = methodSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...values } = parsed.data;
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("payment_methods").update(values).eq("id", id)
    : await supabase.from("payment_methods").insert(values);
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/admin/payment-methods");
  return { ok: id ? "Updated" : "Added" };
}

const SOCIAL_IDS = ["facebook", "instagram", "tiktok", "telegram", "youtube", "x", "whatsapp"] as const;
const socialUrl = z.string().trim().max(300).refine((v) => v === "" || /^https:\/\/\S+\.\S+$/i.test(v), "Links must start with https://");

/** Saves every social link at once. An empty box removes that icon from the site. */
export async function saveSocialLinks(_: ActionState, formData: FormData): Promise<ActionState> {
  const upserts: { platform: string; url: string; sort_order: number }[] = [];
  const removes: string[] = [];
  for (const [i, id] of SOCIAL_IDS.entries()) {
    const parsed = socialUrl.safeParse(formData.get(id) ?? "");
    if (!parsed.success) return { error: `${id}: ${parsed.error.issues[0].message}` };
    if (parsed.data) upserts.push({ platform: id, url: parsed.data, sort_order: i });
    else removes.push(id);
  }
  const supabase = await createClient();
  if (upserts.length) {
    const { error } = await supabase.from("social_links").upsert(upserts.map((u) => ({ ...u, updated_at: new Date().toISOString() })));
    if (error) return { error: friendlyError(error.message) };
  }
  if (removes.length) {
    const { error } = await supabase.from("social_links").delete().in("platform", removes);
    if (error) return { error: friendlyError(error.message) };
  }
  revalidatePath("/", "layout");
  return { ok: "Saved. The icons now show at the bottom of every page." };
}
