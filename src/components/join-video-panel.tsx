"use client";

import { useState } from "react";
import { Video, AlertCircle } from "lucide-react";
import { useTwilioVideoJoin } from "@/hooks/use-twilio-video-join";
import { fetchVideoToken, fetchRooms } from "@/lib/api-client";
import { VideoParticipant } from "./video-participant";
import { VideoCallControls } from "./video-call-controls";
import { CallTimer } from "./call-timer";

interface JoinForm {
  roomName: string;
  workspaceId: string;
  identity: string;
}

const DEFAULT_FORM: JoinForm = {
  roomName: "",
  workspaceId: "447c0d66-ac2b-4120-8378-cf9858fc5af4",
  identity: crypto.randomUUID(),
};

function Field({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg text-sm text-slate-100 bg-slate-800/60 border border-white/8 placeholder-slate-600 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30 transition-colors duration-150"
      />
    </div>
  );
}

export function JoinVideoPanel() {
  const [form, setForm] = useState<JoinForm>(DEFAULT_FORM);
  const [joinError, setJoinError] = useState<string | null>(null);
  const { callState, isMuted, isCameraOff, error, duration, participants, localParticipant, join, leave, endMeeting, kick, toggleMute, toggleCamera } = useTwilioVideoJoin();

  const isConnected = callState === "connected";
  const isConnecting = callState === "connecting";
  const isDisconnecting = callState === "disconnecting";
  const displayError = joinError || error;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    try {
      const rooms = await fetchRooms(form.workspaceId);
      const found = rooms.find(r => r.name === form.roomName);
      const token = await fetchVideoToken(form.workspaceId, form.identity, form.roomName);
      await join(token, form.roomName, found?.id ?? "", form.workspaceId, form.identity);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : "Failed to join");
    }
  };

  if (isConnected) {
    const total = participants.length + (localParticipant ? 1 : 0);
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{ background: "radial-gradient(ellipse at center, #0d1117 0%, #0A0A0F 100%)" }}
      >
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-slate-200">{form.roomName}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <CallTimer seconds={duration} />
          </div>
        </header>

        <div className="flex-1 p-4">
          <div className={`grid gap-3 h-full ${total <= 1 ? "grid-cols-1 max-w-2xl mx-auto" : total <= 4 ? "grid-cols-2" : "grid-cols-3"}`}>
            {localParticipant && <VideoParticipant participant={localParticipant} isLocal />}
            {participants.map(p => (
              <VideoParticipant key={p.sid} participant={p} onKick={() => kick(p.identity)} />
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/8 bg-black/20">
          <VideoCallControls
            isMuted={isMuted}
            isCameraOff={isCameraOff}
            isDisconnecting={isDisconnecting}
            onToggleMute={toggleMute}
            onToggleCamera={toggleCamera}
            onLeave={leave}
            onEndMeeting={endMeeting}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "radial-gradient(ellipse at center, #0d1117 0%, #0A0A0F 100%)" }}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-white/8 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #16161F 0%, #111118 100%)", boxShadow: "0 0 60px rgba(147,51,234,0.08), 0 25px 50px rgba(0,0,0,0.6)" }}
      >
        <div className="px-6 pt-6 pb-4 border-b border-white/5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
            <Video className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-100">Join Video Call</h1>
            <p className="text-xs text-slate-500">Enter room details to join</p>
          </div>
        </div>

        <form onSubmit={handleJoin} className="px-6 py-5 space-y-3">
          {displayError && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-red-900/20 border border-red-500/30">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-300">{displayError}</p>
            </div>
          )}

          <Field label="Room Name" value={form.roomName} placeholder="my-room-1" onChange={v => setForm(p => ({ ...p, roomName: v }))} />
          <Field label="Workspace ID" value={form.workspaceId} placeholder="447c0d66-..." onChange={v => setForm(p => ({ ...p, workspaceId: v }))} />
          <Field label="Identity (optional)" value={form.identity} placeholder="agent-01" onChange={v => setForm(p => ({ ...p, identity: v }))} />

          <button
            type="submit"
            disabled={isConnecting || !form.roomName || !form.workspaceId}
            className="w-full mt-2 py-3.5 rounded-xl font-semibold text-sm text-white bg-purple-600 hover:bg-purple-500 active:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-900/30 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            {isConnecting ? (
              <><span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />Joining...</>
            ) : (
              <><Video className="w-4 h-4" />Join Room</>
            )}
          </button>
        </form>

        <div className="px-6 pb-5">
          <p className="text-center text-xs text-slate-600">Powered by Twilio</p>
        </div>
      </div>
    </div>
  );
}
