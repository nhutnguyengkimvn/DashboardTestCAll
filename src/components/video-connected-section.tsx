"use client";

import type { LocalParticipant, RemoteParticipant } from "twilio-video";
import { VideoParticipant } from "./video-participant";
import { VideoCallControls } from "./video-call-controls";

interface VideoConnectedSectionProps {
  localParticipant: LocalParticipant | null;
  participants: RemoteParticipant[];
  isMuted: boolean;
  isCameraOff: boolean;
  isDisconnecting: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
  onKick: (participantIdentity: string) => Promise<void>;
}

export function VideoConnectedSection({
  localParticipant, participants,
  isMuted, isCameraOff, isDisconnecting,
  onToggleMute, onToggleCamera, onLeave, onEndMeeting, onKick,
}: VideoConnectedSectionProps) {
  const total = participants.length + (localParticipant ? 1 : 0);

  return (
    <div className="flex flex-col gap-4">
      <div className={`grid gap-2 ${total <= 1 ? "grid-cols-1" : "grid-cols-2"}`}>
        {localParticipant && (
          <VideoParticipant participant={localParticipant} isLocal />
        )}
        {participants.map(p => (
          <VideoParticipant key={p.sid} participant={p} onKick={() => onKick(p.identity)} />
        ))}
      </div>

      <VideoCallControls
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        isDisconnecting={isDisconnecting}
        onToggleMute={onToggleMute}
        onToggleCamera={onToggleCamera}
        onLeave={onLeave}
        onEndMeeting={onEndMeeting}
      />
    </div>
  );
}
