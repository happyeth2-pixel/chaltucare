"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiveKitRoom, VideoConference, AudioConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { Phone, Video } from "lucide-react";

interface Joined { token: string; url: string; audioOnly: boolean }

/** Lets IncomingCall know not to ring for a call we are already in. */
export function setActiveCall(appointmentId: string | null) {
  if (typeof window !== "undefined") (window as unknown as { __chaltuActiveCall?: string | null }).__chaltuActiveCall = appointmentId;
}
export function getActiveCall(): string | null {
  return typeof window !== "undefined" ? ((window as unknown as { __chaltuActiveCall?: string | null }).__chaltuActiveCall ?? null) : null;
}

export function CallPanel({
  appointmentId, audioOnly, peerName, autoJoin = false,
}: { appointmentId: string; audioOnly: boolean; peerName: string; autoJoin?: boolean }) {
  const [joined, setJoined] = useState<Joined | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const autoJoined = useRef(false);

  const join = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/livekit/token", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ appointmentId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start the call");
      setActiveCall(appointmentId);
      setJoined(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the call");
    } finally {
      setBusy(false);
    }
  }, [appointmentId]);

  // Answering from the ringing screen opens this page with ?answer=1.
  useEffect(() => {
    if (autoJoin && !autoJoined.current) {
      autoJoined.current = true;
      // Drop ?answer=1 so a page refresh doesn't rejoin.
      window.history.replaceState(null, "", window.location.pathname);
      void join();
    }
  }, [autoJoin, join]);

  useEffect(() => () => setActiveCall(null), []);

  if (joined) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted">Calling {peerName}… they will join when they answer.</p>
        <div data-lk-theme="default" className="overflow-hidden rounded-2xl" style={{ height: audioOnly ? 320 : "70vh", minHeight: 320 }}>
          <LiveKitRoom
            serverUrl={joined.url} token={joined.token} connect
            audio video={!audioOnly}
            onDisconnected={() => { setActiveCall(null); setJoined(null); }}
            onError={(e) => setError(e.message)}
            style={{ height: "100%" }}
          >
            {audioOnly ? <AudioConference /> : <VideoConference />}
          </LiveKitRoom>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6 text-center">
      <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage-600 text-white">
        <span className="absolute inset-0 rounded-full bg-sage-400" style={{ animation: "pulse-ring 2s ease-out infinite" }} />
        <span className="relative">{audioOnly ? <Phone size={28} /> : <Video size={28} />}</span>
      </span>
      <p className="mt-3 text-lg font-extrabold">{audioOnly ? "Voice call" : "Video call"} with {peerName}</p>
      <p className="mt-1 text-sm text-muted">
        Their phone will ring. Allow microphone{audioOnly ? "" : " and camera"} access when asked.
      </p>
      <button onClick={join} disabled={busy} className="btn btn-lg mt-5 w-full bg-sage-600 text-white hover:bg-sage-700 sm:w-auto">
        {busy ? "Connecting…" : `Call ${peerName}`}
      </button>
      {error && <p role="alert" className="alert-error mt-3">{error}</p>}
    </div>
  );
}
