"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, subscribeAsUser } from "@/lib/supabase/client";
import { getActiveCall } from "@/components/consultation/CallPanel";
import { Phone, PhoneOff, Video } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";

interface Ringing { appointmentId: string; from: string; video: boolean }

const RING_FOR_MS = 45_000;

/** Simple two-tone phone ring with the Web Audio API (no sound file needed). */
function startRingtone(): () => void {
  let ctx: AudioContext | null = null;
  try { ctx = new AudioContext(); } catch { return () => {}; }
  const c = ctx;
  const ring = () => {
    const t = c.currentTime;
    for (const [start, freq] of [[0, 480], [0, 620], [0.6, 480], [0.6, 620]] as const) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, t + start);
      gain.gain.setValueAtTime(0, t + start + 0.4);
      osc.connect(gain).connect(c.destination);
      osc.start(t + start);
      osc.stop(t + start + 0.4);
    }
  };
  ring();
  const timer = setInterval(ring, 2500);
  return () => { clearInterval(timer); void c.close(); };
}

/**
 * Shows an incoming-call screen anywhere on the site when the other participant
 * starts a call. Realtime + RLS only deliver call rows for the user's own appointments.
 */
export function IncomingCall({ userId }: { userId: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const drLabel = t.common.dr;
  const fallback = t.call.yourConsultation;
  const [ringing, setRinging] = useState<Ringing | null>(null);
  const stopSound = useRef<() => void>(() => {});

  useEffect(() => {
    const supabase = createClient();
    return subscribeAsUser(supabase, (sb) => sb
      .channel(`calls:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "call_sessions" }, async (payload) => {
        const row = payload.new as { appointment_id?: string; started_by?: string };
        if (!row.appointment_id || !row.started_by) return;
        if (row.started_by === userId || getActiveCall() === row.appointment_id) return;
        const { data: appt } = await supabase.from("appointments")
          .select("consult_type, status, patient_id, doctor_id").eq("id", row.appointment_id).maybeSingle();
        if (!appt || appt.status !== "confirmed") return;
        const { data: caller } = await supabase.from("profiles").select("full_name").eq("id", row.started_by).maybeSingle();
        const isDoctor = row.started_by === appt.doctor_id;
        setRinging({
          appointmentId: row.appointment_id!,
          from: (caller?.full_name ? (isDoctor ? fmt(drLabel, { name: caller.full_name }) : caller.full_name) : "") || fallback,
          video: appt.consult_type === "video",
        });
      }));
  }, [userId, drLabel, fallback]);

  useEffect(() => {
    if (!ringing) return;
    stopSound.current = startRingtone();
    navigator.vibrate?.([600, 300, 600, 300, 600]);
    const timeout = setTimeout(() => setRinging(null), RING_FOR_MS);
    return () => { clearTimeout(timeout); stopSound.current(); };
  }, [ringing]);

  if (!ringing) return null;

  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="incoming-title"
      className="fixed inset-0 z-50 grid place-items-center bg-plum-900/80 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
        <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full bg-sage-600 text-white" aria-hidden>
          <span className="absolute inset-0 rounded-full bg-sage-400" style={{ animation: "pulse-ring 1.4s ease-out infinite" }} />
          <span className="relative">{ringing.video ? <Video size={40} /> : <Phone size={40} />}</span>
        </div>
        <p className="mt-4 text-sm font-medium text-muted">{ringing.video ? t.call.incomingVideo : t.call.incomingVoice}</p>
        <h2 id="incoming-title" className="mt-1 text-2xl font-bold">{ringing.from}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <button onClick={() => setRinging(null)} className="btn-danger btn-lg"><PhoneOff size={20} /> {t.call.decline}</button>
          <button autoFocus onClick={() => { const id = ringing.appointmentId; setRinging(null); router.push(`/appointments/${id}?answer=1`); }}
            className="btn btn-lg bg-sage-600 text-white hover:bg-sage-700"><Phone size={20} /> {t.call.answer}</button>
        </div>
      </div>
    </div>
  );
}
