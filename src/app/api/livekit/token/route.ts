import { NextResponse, type NextRequest } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import type { Appointment } from "@/lib/types";

const EARLY_JOIN_MS = 15 * 60 * 1000;

// Issues a short-lived LiveKit token, only to the patient or doctor of a confirmed
// voice/video appointment. The LiveKit secret never leaves the server.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const appointmentId = typeof body?.appointmentId === "string" ? body.appointmentId : "";
  if (!/^[0-9a-f-]{36}$/i.test(appointmentId)) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in" }, { status: 401 });

  // RLS only returns the row if this user is the patient, the doctor, or an admin.
  const { data: appt } = await supabase.from("appointments").select("*").eq("id", appointmentId).maybeSingle<Appointment>();
  if (!appt || (user.id !== appt.patient_id && user.id !== appt.doctor_id)) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }
  if (appt.status !== "confirmed") return NextResponse.json({ error: "This consultation is not open" }, { status: 409 });
  if (appt.consult_type === "chat") return NextResponse.json({ error: "This is a chat consultation" }, { status: 409 });
  if (Date.now() < new Date(appt.scheduled_at).getTime() - EARLY_JOIN_MS) {
    return NextResponse.json({ error: "The call opens 15 minutes before your appointment time" }, { status: 409 });
  }

  const room = `appt-${appt.id}`;
  const { error } = await supabase.rpc("log_call", { p_appointment: appt.id, p_room: room });
  if (error) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).single();
  const isDoctor = user.id === appt.doctor_id;
  const at = new AccessToken(env.livekitApiKey, env.livekitApiSecret, {
    identity: user.id,
    name: `${isDoctor ? "Dr. " : ""}${profile?.full_name ?? ""}`.trim(),
    ttl: "2h",
  });
  at.addGrant({ room, roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: true });

  return NextResponse.json(
    { token: await at.toJwt(), url: env.livekitUrl, audioOnly: appt.consult_type === "audio" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
