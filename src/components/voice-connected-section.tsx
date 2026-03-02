"use client";

import type { CallParticipant } from "@/types/call";
import { CallControls } from "./call-controls";
import { CallParticipantsList } from "./call-participants-list";

interface VoiceConnectedSectionProps {
  isMuted: boolean;
  isDisconnecting: boolean;
  participants: CallParticipant[];
  heldIds: Set<string>;
  onToggleMute: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
  onInvite: (callee: string, identity: string) => Promise<void>;
  onHold: (participant: CallParticipant, hold: boolean) => Promise<void>;
  onKick: (participant: CallParticipant) => Promise<void>;
}

export function VoiceConnectedSection({
  isMuted, isDisconnecting, participants, heldIds,
  onToggleMute, onLeave, onEndMeeting, onInvite, onHold, onKick,
}: VoiceConnectedSectionProps) {
  return (
    <div className="space-y-4">
      <CallControls
        isMuted={isMuted}
        isDisconnecting={isDisconnecting}
        onToggleMute={onToggleMute}
        onLeave={onLeave}
        onEndMeeting={onEndMeeting}
        onInvite={onInvite}
      />
      <CallParticipantsList
        participants={participants}
        heldIds={heldIds}
        onHold={onHold}
        onKick={onKick}
      />
    </div>
  );
}
