"use client";

import { useState } from "react";
import { Pause, Play, UserX, Phone } from "lucide-react";
import type { CallParticipant } from "@/types/call";

interface ListProps {
  participants: CallParticipant[];
  heldIds: Set<string>;
  onHold: (participant: CallParticipant, hold: boolean) => Promise<void>;
  onKick: (participant: CallParticipant) => Promise<void>;
}

interface CardProps {
  participant: CallParticipant;
  isOnHold: boolean;
  onHold: (hold: boolean) => Promise<void>;
  onKick: () => Promise<void>;
}

function ParticipantCard({ participant, isOnHold, onHold, onKick }: CardProps) {
  const [holdLoading, setHoldLoading] = useState(false);
  const [kickLoading, setKickLoading] = useState(false);

  const handleHold = async () => {
    setHoldLoading(true);
    try { await onHold(!isOnHold); } finally { setHoldLoading(false); }
  };

  const handleKick = async () => {
    setKickLoading(true);
    try { await onKick(); } finally { setKickLoading(false); }
  };

  const digits = participant.callee.replace(/\D/g, "");
  const initials = digits.slice(-2);

  return (
    <div className={`
      flex flex-col gap-3 p-3 rounded-xl border transition-all duration-200
      ${isOnHold
        ? "bg-amber-500/5 border-amber-500/25"
        : "bg-slate-800/50 border-white/8 hover:border-white/14"
      }
    `}>
      {/* Avatar + info + status */}
      <div className="flex items-start gap-2">
        <div className={`
          w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
          text-xs font-semibold tabular-nums
          ${isOnHold ? "bg-amber-500/20 text-amber-400" : "bg-blue-600/20 text-blue-400"}
        `}>
          {initials ? initials : <Phone className="w-4 h-4" />}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-200 truncate leading-tight">
            {participant.callee}
          </p>
          {participant.id && (
            <p className="text-xs text-slate-500 truncate mt-0.5">ID: {participant.id}</p>
          )}
          {participant.caller && (
            <p className="text-xs text-slate-500 truncate">via {participant.caller}</p>
          )}
        </div>

        <span className={`
          flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 mt-0.5
          ${isOnHold ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}
        `}>
          <span className={`w-1 h-1 rounded-full ${isOnHold ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
          {isOnHold ? "Hold" : "Live"}
        </span>
      </div>

      {/* Hold + Kick actions */}
      <div className="flex gap-1.5">
        <button
          onClick={handleHold}
          disabled={holdLoading || kickLoading}
          aria-label={isOnHold ? "Resume participant" : "Hold participant"}
          className={`
            flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg
            text-xs font-medium transition-all duration-150 cursor-pointer disabled:opacity-50
            ${isOnHold
              ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30"
              : "bg-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-white/6"
            }
          `}
        >
          {holdLoading
            ? <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
            : isOnHold ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />
          }
          {isOnHold ? "Resume" : "Hold"}
        </button>

        <button
          onClick={handleKick}
          disabled={kickLoading || holdLoading}
          aria-label="Remove participant"
          className="
            flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg
            text-xs font-medium border border-white/6
            bg-slate-700/60 text-slate-400
            hover:text-red-400 hover:bg-red-900/20 hover:border-red-500/30
            transition-all duration-150 cursor-pointer disabled:opacity-50
          "
        >
          {kickLoading
            ? <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
            : <UserX className="w-3.5 h-3.5" />
          }
          Kick
        </button>
      </div>
    </div>
  );
}

export function CallParticipantsList({ participants, heldIds, onHold, onKick }: ListProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          Participants
        </span>
        <span className="px-1.5 py-0.5 rounded-full bg-slate-700/60 text-xs text-slate-400 font-medium tabular-nums">
          {participants.length}
        </span>
      </div>

      {participants.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 py-5 rounded-xl border border-dashed border-white/8 bg-slate-800/20">
          <Phone className="w-4 h-4 text-slate-600" />
          <p className="text-xs text-slate-600">No additional participants</p>
        </div>
      ) : (
        <div className={`grid gap-2 ${participants.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
          {participants.map(p => (
            <ParticipantCard
              key={p.id}
              participant={p}
              isOnHold={heldIds.has(p.id)}
              onHold={(hold) => onHold(p, hold)}
              onKick={() => onKick(p)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
