"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/format";
import type { ActionState } from "@/lib/types";

const bookSchema = z.object({
  doctor_id: z.uuid(),
  consult_type: z.enum(["chat", "audio", "video"], { message: "Choose chat, voice or video" }),
  scheduled_at: z.iso.datetime({ message: "Choose a time" }),
  reason: z.string().trim().max(1000).default(""),
});

export async function bookAppointment(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = bookSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { doctor_id, consult_type, scheduled_at, reason } = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/doctors/${doctor_id}`);

  const { data: id, error } = await supabase.rpc("book_appointment", {
    p_doctor: doctor_id, p_type: consult_type, p_at: scheduled_at, p_reason: reason,
  });
  if (error) return { error: friendlyError(error.message) };
  redirect(`/appointments/${id}`);
}

const submitSchema = z.object({
  appointment_id: z.uuid(),
  method_id: z.coerce.number({ message: "Choose how you paid" }).int().positive("Choose how you paid"),
  transaction_ref: z.string().trim().max(100).default(""),
  receipt_path: z.string().min(1, "Upload the payment screenshot"),
});

export async function submitPayment(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = submitSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_payment", {
    p_appointment: d.appointment_id, p_method: d.method_id, p_reference: d.transaction_ref || null, p_receipt_path: d.receipt_path,
  });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath(`/appointments/${d.appointment_id}`);
  return { ok: "Thank you! We are checking your payment. You'll get a notification when it is approved." };
}

export async function reviewPayment(_: ActionState, formData: FormData): Promise<ActionState> {
  const appointmentId = String(formData.get("appointment_id") ?? "");
  const approve = formData.get("decision") === "approve";
  const reason = String(formData.get("reason") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_payment", { p_appointment: appointmentId, p_approve: approve, p_reason: reason });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/admin/payments");
  revalidatePath("/doctor/payments");
  return { ok: approve ? "Approved — the patient has been notified." : "Rejected — the patient has been asked to resubmit." };
}

export async function cancelAppointment(_: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("appointment_id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_appointment", { p_appointment: id });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath(`/appointments/${id}`);
  return { ok: "Cancelled." };
}

export async function completeAppointment(_: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("appointment_id") ?? "");
  const summary = String(formData.get("summary") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("complete_appointment", { p_appointment: id, p_summary: summary });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath(`/appointments/${id}`);
  return { ok: "Consultation completed." };
}

export async function addDoctorNote(_: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("appointment_id") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!note) return { error: "Write a note first" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("doctor_notes").insert({ appointment_id: id, doctor_id: user.id, note });
  if (error) return { error: friendlyError(error.message) };
  revalidatePath(`/appointments/${id}`);
  return { ok: "Note saved." };
}

export async function submitReview(_: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("appointment_id") ?? "");
  const doctorId = String(formData.get("doctor_id") ?? "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 1000);
  if (!(rating >= 1 && rating <= 5)) return { error: "Choose 1 to 5 stars" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("reviews").insert({
    appointment_id: id, doctor_id: doctorId, patient_id: user.id, rating, comment,
  });
  if (error) return { error: /duplicate/i.test(error.message) ? "You already reviewed this consultation." : friendlyError(error.message) };
  revalidatePath(`/appointments/${id}`);
  return { ok: "Thank you for your feedback!" };
}
