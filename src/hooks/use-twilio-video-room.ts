"use client";

import { useState, useCallback, useRef } from "react";
import type { Room, LocalParticipant, RemoteParticipant } from "twilio-video";
import type { CallState, RoomResponse } from "@/types/call";
import { leaveRoom, endRoom, kickParticipant } from "@/lib/api-client";

export function useTwilioVideoRoom() {
  const [callState, setCallState] = useState<CallState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
  const [localParticipant, setLocalParticipant] = useState<LocalParticipant | null>(null);

  const roomRef = useRef<Room | null>(null);
  const roomIdRef = useRef<string | null>(null);
  const workspaceIdRef = useRef<string>("");
  const identityRef = useRef<string>("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const reset = useCallback(() => {
    const room = roomRef.current;
    if (room) {
      room.localParticipant.videoTracks.forEach(pub => pub.track.stop());
      room.localParticipant.audioTracks.forEach(pub => pub.track.stop());
      room.disconnect();
    }
    roomRef.current = null;
    roomIdRef.current = null;
    setLocalParticipant(null);
    setParticipants([]);
    setIsMuted(false);
    setIsCameraOff(false);
    setDuration(0);
    stopTimer();
  }, [stopTimer]);

  const connect = useCallback(async (
    token: string,
    room: RoomResponse,
    workspaceId: string,
    identity: string,
    roomName: string,
  ) => {
    setCallState("connecting");
    setError(null);
    roomIdRef.current = room.id;
    workspaceIdRef.current = workspaceId;
    identityRef.current = identity;

    try {
      const { connect: twilioConnect } = await import("twilio-video");
      const twilioRoom = await twilioConnect(token, { name: roomName, audio: true, video: { width: 640 } });
      roomRef.current = twilioRoom;
      setLocalParticipant(twilioRoom.localParticipant);
      setParticipants(Array.from(twilioRoom.participants.values()));

      twilioRoom.on("participantConnected", p => setParticipants(prev => [...prev, p as RemoteParticipant]));
      twilioRoom.on("participantDisconnected", p => setParticipants(prev => prev.filter(x => x.sid !== p.sid)));
      twilioRoom.once("disconnected", (_, err) => {
        if (err) setError(err.message);
        reset();
        setCallState("idle");
      });

      setCallState("connected");
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
      setCallState("error");
      reset();
    }
  }, [reset]);

  const disconnect = useCallback(async () => {
    setCallState("disconnecting");
    if (roomIdRef.current) {
      await leaveRoom(roomIdRef.current, workspaceIdRef.current, identityRef.current).catch(() => {});
    }
    reset();
    setCallState("idle");
  }, [reset]);

  const endMeeting = useCallback(async () => {
    setCallState("disconnecting");
    if (roomIdRef.current) {
      await endRoom(roomIdRef.current, workspaceIdRef.current, identityRef.current).catch(() => {});
    }
    reset();
    setCallState("idle");
  }, [reset]);

  const kick = useCallback(async (participantIdentity: string) => {
    if (!roomIdRef.current) return;
    await kickParticipant(roomIdRef.current, workspaceIdRef.current, participantIdentity);
  }, []);

  const toggleMute = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    const next = !isMuted;
    room.localParticipant.audioTracks.forEach(pub => next ? pub.track.disable() : pub.track.enable());
    setIsMuted(next);
  }, [isMuted]);

  const toggleCamera = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    const next = !isCameraOff;
    room.localParticipant.videoTracks.forEach(pub => next ? pub.track.disable() : pub.track.enable());
    setIsCameraOff(next);
  }, [isCameraOff]);

  return {
    callState, isMuted, isCameraOff, error, duration,
    participants, localParticipant,
    connect, disconnect, endMeeting, kick, toggleMute, toggleCamera,
  };
}
