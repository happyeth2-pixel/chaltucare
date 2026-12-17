"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiveKitRoom, VideoConference, AudioConference, useRemoteParticipants } from "@livekit/components-react";
import { MediaDeviceFailure, VideoPresets, type RoomOptions } from "livekit-client";

// Light settings for cheap phones, old PCs and slow internet: 640×360 camera,
// a small extra layer the server can switch to, and video only at the size shown.
// Kept outside the component so the room is not recreated on re-render.
const ROOM_OPTIONS: RoomOptions = {
  adaptiveStream: true,
  dynacast: true,
  videoCaptureDefaults: { resolution: VideoPresets.h360.resolution },
  publishDefaults: { simulcast: true, videoSimulcastLayers: [VideoPresets.h180], videoEncoding: VideoPresets.h360.encoding },
  audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
};
import "@livekit/components-styles";
import { Phone, Video } from "lucide-react";

interface Joined { token: string; url: string; audioOnly: boolean }

function deviceMessage(failure: MediaDeviceFailure | undefined, kind: MediaDeviceKind | undefined): string {
  const what = kind === "audioinput" ? "microphone" : kind === "videoinput" ? "camera" : "camera or microphone";
  switch (failure) {
    case MediaDeviceFailure.PermissionDenied:
      return `Your ${what} is blocked. Click the camera icon in the address bar, choose “Allow”, then leave and join the call again.`;
    case MediaDeviceFailure.NotFound:
      return `No ${what} was found on this device. Check that it is connected.`;
    case MediaDeviceFailure.DeviceInUse:
      return `Your ${what} is being used by another app (Zoom, Teams, Camera app or another tab). Close it, then leave and join again.`;
    default:
      return `Your ${what} could not start. Close other apps using it, or try another one from the arrow next to the button.`;
  }
}

/** Shown inside the room: "Calling…" until the other person is actually here. */
function CallStatus({ peerName }: { peerName: string }) {
  const others = useRemoteParticipants();
  return (
    <p className="mb-2 text-sm text-muted">
      {others.length > 0 ? `You are connected with ${peerName}.` : `Calling ${peerName}… they will join when they answer.`}
    </p>
  );
}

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
      <LiveKitRoom
        serverUrl={joined.url} token={joined.token} connect options={ROOM_OPTIONS}
        audio video={!audioOnly}
        onDisconnected={() => { setActiveCall(null); setJoined(null); }}
        onError={(e) => setError(e.message)}
        onMediaDeviceFailure={(failure, kind) => setError(deviceMessage(failure, kind))}
        className="space-y-2"
      >
        <CallStatus peerName={peerName} />
        {error && <p role="alert" className="alert-error">{error}</p>}
        <div data-lk-theme="default" className="overflow-hidden rounded-2xl" style={{ height: audioOnly ? 320 : "70vh", minHeight: 320 }}>
          {audioOnly ? <AudioConference /> : <VideoConference />}
        </div>
        {!audioOnly && (
          <p className="text-xs text-muted">
            Camera black? Close other apps that use the camera, open the camera cover or switch, or pick another camera with the arrow next to “Camera”.
          </p>
        )}
      </LiveKitRoom>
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
