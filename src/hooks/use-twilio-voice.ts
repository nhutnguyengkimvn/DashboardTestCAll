"use client";

import { useState, useCallback, useRef } from "react";
import type { Device, Call } from "@twilio/voice-sdk";
import type { CallState, RoomResponse } from "@/types/call";
import { leaveRoom, endRoom } from "@/lib/api-client";

export function useTwilioVoice() {
  const [callState, setCallState] = useState<CallState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);

  const deviceRef = useRef<Device | null>(null);
  const callRef = useRef<Call | null>(null);
  const roomIdRef = useRef<string | null>(null);
  const workspaceIdRef = useRef<string>("");
  const identityRef = useRef<string>("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    deviceRef.current?.destroy();
    deviceRef.current = null;
    callRef.current = null;
    roomIdRef.current = null;
    setIsMuted(false);
    setDuration(0);
    stopTimer();
  }, [stopTimer]);

  const connect = useCallback(async (
    token: string,
    phoneNumber: string,
    room: RoomResponse,
    workspaceId: string,
    identity: string,
  ) => {
    setCallState("connecting");
    setError(null);
    roomIdRef.current = room.id;
    workspaceIdRef.current = workspaceId;
    identityRef.current = identity;

    try {
      const { Device } = await import("@twilio/voice-sdk");

      const device = new Device(token, { logLevel: "warn" });
      deviceRef.current = device;

      // Device-level errors (audio permissions denied, token expired, ICE failures)
      device.on("error", (twilioError: { message: string }) => {
        setError(twilioError.message);
        setCallState("error");
        reset();
      });

      // Normalize to E.164: 2125551234 → +12125551234 (US default)
      const digits = phoneNumber.replace(/\D/g, "");
      const to = phoneNumber.startsWith("+") ? phoneNumber : `+1${digits}`;

      const params: Record<string, string> = {
        To: to,
        room_call_id: room.id,
        workspace_id: workspaceId,
        identity,
      };
      const call = await device.connect({ params });
      callRef.current = call;

      // "accept" fires when WebRTC audio channel is established — audio is live at this point
      call.on("accept", () => {
        setCallState("connected");
        setDuration(0);
        timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
      });

      call.on("disconnect", () => {
        setCallState("idle");
        reset();
      });
      call.on("cancel", () => {
        setCallState("idle");
        reset();
      });
      call.on("error", (err: Error) => {
        setError(err.message);
        setCallState("error");
        reset();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
      setCallState("error");
      reset();
    }
  }, [reset]);

  const disconnect = useCallback(async () => {
    setCallState("disconnecting");

    // 1. Notify backend first — ignore errors so SDK disconnect always runs
    if (roomIdRef.current) {
      await leaveRoom(roomIdRef.current, workspaceIdRef.current, identityRef.current).catch(() => {});
    }

    // 2. Disconnect Twilio SDK
    callRef.current?.disconnect();

    reset();
    setCallState("idle");
  }, [reset]);

  const endMeeting = useCallback(async () => {
    setCallState("disconnecting");

    // End room for all participants, then disconnect SDK
    if (roomIdRef.current) {
      await endRoom(roomIdRef.current, workspaceIdRef.current, identityRef.current).catch(() => {});
    }

    callRef.current?.disconnect();
    reset();
    setCallState("idle");
  }, [reset]);

  const toggleMute = useCallback(() => {
    const call = callRef.current;
    if (!call) return;
    const next = !isMuted;
    call.mute(next);
    setIsMuted(next);
  }, [isMuted]);

  const getRoomId = useCallback(() => roomIdRef.current, []);
  const getWorkspaceId = useCallback(() => workspaceIdRef.current, []);
  const getCallSid = useCallback(() => callRef.current?.parameters?.CallSid ?? null, []);

  return { callState, isMuted, error, duration, connect, disconnect, endMeeting, toggleMute, getRoomId, getWorkspaceId, getCallSid };
}
