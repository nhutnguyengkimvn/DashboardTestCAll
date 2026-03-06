"use client";

import { useState, useEffect, useRef } from "react";
import { PhoneCall, Video, AlertCircle } from "lucide-react";
import { useTwilioVoice } from "@/hooks/use-twilio-voice";
import { useTwilioVideoRoom } from "@/hooks/use-twilio-video-room";
import { useRooms } from "@/hooks/use-rooms";
import { fetchVoiceToken, fetchVideoToken, createRoom, inviteParticipant, kickParticipant, holdParticipant } from "@/lib/api-client";
import { CallTimer } from "./call-timer";
import { CallForm } from "./call-form";
import { CallTypeToggle } from "./call-type-toggle";
import { CallHistoryList } from "./call-history-list";
import { VideoConnectedSection } from "./video-connected-section";
import { VoiceConnectedSection } from "./voice-connected-section";
import type { CallFormData, CallParticipant } from "@/types/call";

const DEFAULT_FORM: CallFormData = {
  workspaceId: "447c0d66-ac2b-4120-8378-cf9858fc5af4",
  callerIdentity: "f9deb6d0-55e7-4bed-9d36-482cad36b442",
  calleeIdentity: "",
  roomName: "",
  phoneNumber: "",
  callType: "voice",
};

export function CallRoomPanel() {
  const voice = useTwilioVoice();
  const videoRoom = useTwilioVideoRoom();
  const [form, setForm] = useState<CallFormData>(DEFAULT_FORM);
  const [startError, setStartError] = useState<string | null>(null);
  const [invitedParticipants, setInvitedParticipants] = useState<CallParticipant[]>([]);
  const [heldIds, setHeldIds] = useState<Set<string>>(new Set());
  const [isMainOnHold, setIsMainOnHold] = useState(false);
  const [isMainCalleeKicked, setIsMainCalleeKicked] = useState(false);

  const { rooms, loading: roomsLoading, error: roomsError, refresh: refreshRooms } = useRooms(form.workspaceId);

  const isVideo = form.callType === "video";
  const active = isVideo ? videoRoom : voice;
  const { callState, isMuted, error, duration } = active;


  // Clean local state when conference ends externally (remote hang up, Twilio end, etc.)
  const wasActiveRef = useRef(false);
  useEffect(() => {
    if (callState === "connected" || callState === "connecting") {
      wasActiveRef.current = true;
    }
    if (callState === "idle" && wasActiveRef.current) {
      wasActiveRef.current = false;
      setInvitedParticipants([]);
      setHeldIds(new Set());
      setIsMainOnHold(false);
      setIsMainCalleeKicked(false);
      refreshRooms();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callState]);

  const isConnected = callState === "connected";
  const isConnecting = callState === "connecting";
  const isDisconnecting = callState === "disconnecting";
  const displayError = startError || error;

  const handleStart = async () => {
    setStartError(null);
    try {
      if (isVideo) {
        const room = await createRoom(form.workspaceId, form.roomName, "video");
        const token = await fetchVideoToken(form.workspaceId, form.callerIdentity, room.name);
        await videoRoom.connect(token, room, form.workspaceId, form.callerIdentity, form.roomName);
      } else {
        const [token, room] = await Promise.all([
          fetchVoiceToken(form.workspaceId, form.callerIdentity),
          createRoom(form.workspaceId, form.roomName, "voice"),
        ]);
        await voice.connect(token, form.phoneNumber, room, form.workspaceId, form.callerIdentity, form.calleeIdentity);
      }
      refreshRooms();
    } catch (err) {
      setStartError(err instanceof Error ? err.message : "Failed to start call");
    }
  };

  const handleDisconnect = async () => {
    await active.disconnect();
    setInvitedParticipants([]);
    setHeldIds(new Set());
    setIsMainOnHold(false);
    refreshRooms();
  };
  const handleEndMeeting = async () => {
    await active.endMeeting();
    setInvitedParticipants([]);
    setHeldIds(new Set());
    refreshRooms();
  };

  const handleMainHold = async () => {
    const roomId = voice.getRoomId();
    if (!roomId) return;
    const next = !isMainOnHold;
    await holdParticipant(roomId, form.calleeIdentity, voice.getWorkspaceId(), next);
    setIsMainOnHold(next);
  };

  const handleVideoKick = async (participantIdentity: string) => {
    try {
      await videoRoom.kick(participantIdentity);
    } catch (err) {
      setStartError(err instanceof Error ? err.message : "Kick failed");
    }
  };

  const handleMainKick = async () => {
    const roomId = voice.getRoomId();
    if (!roomId) return;
    try {
      await kickParticipant(roomId, voice.getWorkspaceId(), form.calleeIdentity);
      setIsMainCalleeKicked(true);
    } catch (err) {
      setStartError(err instanceof Error ? err.message : "Kick failed");
    }
  };

  const handleInvite = async (callee: string, callerIdentity: string, calleeIdentity: string) => {
    const roomId = voice.getRoomId();
    if (!roomId) return;
    const participant = await inviteParticipant(roomId, voice.getWorkspaceId(), callee, callerIdentity, calleeIdentity);
    setInvitedParticipants(prev => [...prev, { ...participant, id: calleeIdentity || participant.id }]);
  };

  const handleKick = async (participant: CallParticipant) => {
    const roomId = voice.getRoomId();
    if (!roomId) { console.warn("[kick] no roomId"); return; }
    const participantId = participant.id;
    if (!participantId) { console.warn("[kick] participant has no id", participant); return; }
    try {
      await kickParticipant(roomId, voice.getWorkspaceId(), participantId);
      setInvitedParticipants(prev => prev.filter(p => p.id !== participant.id));
      setHeldIds(prev => { const next = new Set(prev); next.delete(participant.id); return next; });
    } catch (err) {
      console.error("[kick] failed", err);
      setStartError(err instanceof Error ? err.message : "Kick failed");
    }
  };

  const handleHold = async (participant: CallParticipant, hold: boolean) => {
    const roomId = voice.getRoomId();
    if (!roomId) return;
    try {
      await holdParticipant(roomId, participant.id, voice.getWorkspaceId(), hold);
    } catch (err) {
      console.error("[hold] failed", err);
      setStartError(err instanceof Error ? err.message : "Hold failed");
      return;
    }
    setHeldIds(prev => {
      const next = new Set(prev);
      hold ? next.add(participant.id) : next.delete(participant.id);
      return next;
    });
  };

  return (
    <div
      className="min-h-screen p-4 md:p-6 lg:p-8"
      style={{ background: "radial-gradient(ellipse at center, #0d1117 0%, #0A0A0F 100%)" }}
    >
      <header className="mb-6">
        <h1 className="text-lg font-semibold text-slate-100">Call Dashboard</h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage voice and video calls</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4 lg:gap-6 items-start">
        <div
          className="rounded-2xl border border-white/8 overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #16161F 0%, #111118 100%)",
            boxShadow: "0 0 60px rgba(59,130,246,0.08), 0 25px 50px rgba(0,0,0,0.6)",
          }}
        >
          <div className="px-5 pt-5 pb-4 border-b border-white/5">
            <CallTypeToggle
              value={form.callType}
              onChange={(type) => setForm((prev) => ({ ...prev, callType: type }))}
              disabled={isConnecting || isConnected || isDisconnecting}
            />
          </div>

          <div className="px-6 pt-5 pb-4 text-center border-b border-white/5">
            <div className="relative inline-flex mb-4">
              {isConnected && (
                <>
                  <span className="absolute inset-0 rounded-full pulse-ring bg-blue-500/20" />
                  <span className="absolute inset-0 rounded-full pulse-ring bg-blue-500/10" style={{ animationDelay: "0.5s" }} />
                </>
              )}
              <div className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                isConnected
                  ? isVideo
                    ? "bg-purple-600/20 border-2 border-purple-500/50 shadow-lg shadow-purple-900/30"
                    : "bg-blue-600/20 border-2 border-blue-500/50 shadow-lg shadow-blue-900/30"
                  : "bg-slate-800/80 border-2 border-white/10"
              }`}>
                {isVideo
                  ? <Video className={`w-6 h-6 ${isConnected ? "text-purple-400" : "text-slate-400"}`} />
                  : <PhoneCall className={`w-6 h-6 ${isConnected ? "text-blue-400" : "text-slate-400"}`} />
                }
              </div>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                isConnected ? "bg-emerald-400 shadow-sm shadow-emerald-400" :
                isConnecting || isDisconnecting ? "bg-amber-400 animate-pulse" : "bg-slate-600"
              }`} />
              <span className="text-xs text-slate-400">
                {callState === "idle" ? "Ready" :
                 callState === "connecting" ? "Connecting..." :
                 callState === "connected" ? `In ${isVideo ? "video" : "voice"} call` :
                 callState === "disconnecting" ? "Leaving..." : "Error"}
              </span>
              {isConnected && <CallTimer seconds={duration} />}
            </div>
          </div>

          <div className="px-6 py-5">
            {displayError && (
              <div className="mb-4 flex items-start gap-2 px-3 py-2.5 rounded-lg bg-red-900/20 border border-red-500/30">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-300 leading-relaxed">{displayError}</p>
              </div>
            )}

            {!isConnected && !isDisconnecting && (
              <CallForm
                data={form}
                onChange={(field, value) => setForm((prev) => ({ ...prev, [field]: value }))}
                onSubmit={handleStart}
                onFillDefaults={setForm}
                loading={isConnecting}
              />
            )}

            {isConnected && isVideo && (
              <VideoConnectedSection
                localParticipant={videoRoom.localParticipant}
                participants={videoRoom.participants}
                isMuted={videoRoom.isMuted}
                isCameraOff={videoRoom.isCameraOff}
                isDisconnecting={isDisconnecting}
                onToggleMute={videoRoom.toggleMute}
                onToggleCamera={videoRoom.toggleCamera}
                onLeave={handleDisconnect}
                onEndMeeting={handleEndMeeting}
                onKick={handleVideoKick}
              />
            )}

            {isConnected && !isVideo && (
              <VoiceConnectedSection
                callee={form.phoneNumber}
                isMuted={voice.isMuted}
                isMainOnHold={isMainOnHold}
                isMainCalleeKicked={isMainCalleeKicked}
                isDisconnecting={isDisconnecting}
                participants={invitedParticipants}
                heldIds={heldIds}
                onToggleMute={voice.toggleMute}
                onMainHold={handleMainHold}
                onMainKick={handleMainKick}
                onLeave={handleDisconnect}
                onEndMeeting={handleEndMeeting}
                onInvite={handleInvite}
                onHold={handleHold}
                onKick={handleKick}
              />
            )}

            {isDisconnecting && (
              <div className="flex items-center justify-center gap-2 text-sm text-slate-400 py-4">
                <span className="w-4 h-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
                Leaving room...
              </div>
            )}
          </div>

          <div className="px-6 pb-5">
            <p className="text-center text-xs text-slate-600">Powered by Twilio</p>
          </div>
        </div>

        <CallHistoryList rooms={rooms} loading={roomsLoading} error={roomsError} onRefresh={refreshRooms} />
      </div>
    </div>
  );
}
