"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiveKitRoom, VideoConference, AudioConference } from "@livekit/components-react";
import "@livekit/components-styles";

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
    <div className="rounded-2xl border border-line bg-white p-5 text-center">
      <p className="text-3xl" aria-hidden>{audioOnly ? "📞" : "🎥"}</p>
      <p className="mt-2 font-semibold">{audioOnly ? "Voice call" : "Video call"} with {peerName}</p>
      <p className="mt-1 text-sm text-muted">
        Their phone will ring. Allow microphone{audioOnly ? "" : " and camera"} access when asked.
      </p>
      <button onClick={join} disabled={busy} className="btn-primary btn-lg mt-4 w-full sm:w-auto">
        {busy ? "Connecting…" : `Call ${peerName}`}
      </button>
      {error && <p role="alert" className="alert-error mt-3">{error}</p>}
    </div>
  );
}
