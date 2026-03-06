"use client";

import type { CallParticipant } from "@/types/call";
import { CallControls } from "./call-controls";
import { CallParticipantsList } from "./call-participants-list";

interface VoiceConnectedSectionProps {
  callee: string;
  isMuted: boolean;
  isMainOnHold: boolean;
  isMainCalleeKicked: boolean;
  isDisconnecting: boolean;
  participants: CallParticipant[];
  heldIds: Set<string>;
  onToggleMute: () => void;
  onMainHold: () => void;
  onMainKick: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
  onInvite: (callee: string, callerIdentity: string, calleeIdentity: string) => Promise<void>;
  onHold: (participant: CallParticipant, hold: boolean) => Promise<void>;
  onKick: (participant: CallParticipant) => Promise<void>;
}

export function VoiceConnectedSection({
  callee, isMuted, isMainOnHold, isMainCalleeKicked, isDisconnecting,
  participants, heldIds,
  onToggleMute, onMainHold, onMainKick, onLeave, onEndMeeting, onInvite, onHold, onKick,
}: VoiceConnectedSectionProps) {
  return (
    <div className="space-y-4">
      <CallControls
        callee={callee}
        isMuted={isMuted}
        isMainOnHold={isMainOnHold}
        isMainCalleeKicked={isMainCalleeKicked}
        isDisconnecting={isDisconnecting}
        onToggleMute={onToggleMute}
        onMainHold={onMainHold}
        onMainKick={onMainKick}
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
