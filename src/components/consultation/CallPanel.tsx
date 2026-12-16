"use client";

import { useState } from "react";
import { LiveKitRoom, VideoConference, AudioConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { createClient } from "@/lib/supabase/client";

interface Joined { token: string; url: string; audioOnly: boolean }

export function CallPanel({
  appointmentId, userId, audioOnly, opensAt,
}: { appointmentId: string; userId: string; audioOnly: boolean; opensAt: string }) {
  const [joined, setJoined] = useState<Joined | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function join() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/livekit/token", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ appointmentId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start the call");
      setJoined(data);
      // Let the other person know (shows in their chat instantly).
      await createClient().from("messages").insert({
        appointment_id: appointmentId, sender_id: userId,
        body: `${audioOnly ? "📞" : "🎥"} I joined the ${audioOnly ? "voice" : "video"} call. Tap “Join call” to connect.`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the call");
    } finally {
      setBusy(false);
    }
  }

  if (joined) {
    return (
      <div data-lk-theme="default" className="overflow-hidden rounded-2xl" style={{ height: audioOnly ? 320 : "70vh", minHeight: 320 }}>
        <LiveKitRoom
          serverUrl={joined.url} token={joined.token} connect
          audio video={!audioOnly}
          onDisconnected={() => setJoined(null)}
          onError={(e) => setError(e.message)}
          style={{ height: "100%" }}
        >
          {audioOnly ? <AudioConference /> : <VideoConference />}
        </LiveKitRoom>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-5 text-center">
      <p className="text-3xl" aria-hidden>{audioOnly ? "📞" : "🎥"}</p>
      <p className="mt-2 font-semibold">{audioOnly ? "Voice call" : "Video call"}</p>
      <p className="mt-1 text-sm text-muted">
        Opens 15 minutes before {new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit" }).format(new Date(opensAt))}.
        Allow microphone{audioOnly ? "" : " and camera"} access when asked.
      </p>
      <button onClick={join} disabled={busy} className="btn-primary btn-lg mt-4 w-full sm:w-auto">
        {busy ? "Connecting…" : "Join call"}
      </button>
      {error && <p role="alert" className="alert-error mt-3">{error}</p>}
    </div>
  );
}
