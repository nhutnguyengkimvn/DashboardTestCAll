"use client";

import { Pause, Play, UserMinus } from "lucide-react";
import type { CallParticipant } from "@/types/call";

interface CallParticipantsListProps {
  participants: CallParticipant[];
  heldIds: Set<string>;
  onHold: (participant: CallParticipant, hold: boolean) => Promise<void>;
  onKick: (participant: CallParticipant) => Promise<void>;
}

export function CallParticipantsList({ participants, heldIds, onHold, onKick }: CallParticipantsListProps) {
  if (participants.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Participants</p>
      {participants.map(p => {
        const onHoldNow = heldIds.has(p.id);
        return (
          <div
            key={p.id}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-white/6"
          >
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${onHoldNow ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
            <span className="flex-1 text-xs text-slate-300 truncate">{p.callee}</span>
            {onHoldNow && <span className="text-xs text-amber-400/80">on hold</span>}

            <button
              onClick={() => onHold(p, !onHoldNow)}
              aria-label={onHoldNow ? "Resume" : "Hold"}
              className={`p-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                onHoldNow
                  ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                  : "bg-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700"
              }`}
            >
              {onHoldNow ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => onKick(p)}
              aria-label="Kick participant"
              className="p-1.5 rounded-lg bg-slate-700/60 text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-all duration-150 cursor-pointer"
            >
              <UserMinus className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
