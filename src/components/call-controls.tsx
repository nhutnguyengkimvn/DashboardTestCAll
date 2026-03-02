"use client";

import { useState } from "react";
import { PhoneOff, Mic, MicOff, PhoneOff as EndIcon, UserPlus, Phone, X } from "lucide-react";

interface CallControlsProps {
  isMuted: boolean;
  isDisconnecting: boolean;
  onToggleMute: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
  onInvite: (callee: string, identity: string) => Promise<void>;
}

export function CallControls({
  isMuted, isDisconnecting,
  onToggleMute, onLeave, onEndMeeting, onInvite,
}: CallControlsProps) {
  const [showInvite, setShowInvite] = useState(false);
  const [callee, setCallee] = useState("");
  const [identity, setIdentity] = useState("");
  const [isCalling, setIsCalling] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callee) return;
    setIsCalling(true);
    try {
      await onInvite(callee, identity);
      setCallee("");
      setIdentity("");
      setShowInvite(false);
    } finally {
      setIsCalling(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Primary row */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={onToggleMute}
          aria-label={isMuted ? "Unmute" : "Mute"}
          className={`
            w-14 h-14 rounded-full flex items-center justify-center
            transition-all duration-200 cursor-pointer
            focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
            ${isMuted
              ? "bg-amber-500/20 border border-amber-500/50 focus-visible:ring-amber-400"
              : "bg-slate-800 hover:bg-slate-700 border border-white/10 focus-visible:ring-slate-400"
            }
          `}
        >
          {isMuted
            ? <MicOff className="w-5 h-5 text-amber-400" />
            : <Mic className="w-5 h-5 text-slate-300" />
          }
        </button>

        <button
          onClick={onLeave}
          disabled={isDisconnecting}
          aria-label="Leave call"
          className="
            w-16 h-16 rounded-full flex items-center justify-center
            bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200 cursor-pointer shadow-lg shadow-red-900/40
            focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
          "
        >
          <PhoneOff className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Invite section */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowInvite(v => !v)}
          className="
            w-full py-2 rounded-xl text-xs font-medium cursor-pointer
            flex items-center justify-center gap-2
            border border-white/8 bg-slate-800/40 hover:bg-slate-700/50
            text-slate-400 hover:text-slate-300 transition-all duration-150
          "
        >
          {showInvite ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
          {showInvite ? "Cancel" : "Call Participant"}
        </button>

        {showInvite && (
          <form onSubmit={handleInvite} className="space-y-2">
            <input
              type="tel"
              value={callee}
              onChange={e => setCallee(e.target.value)}
              placeholder="+84901234567"
              autoFocus
              className="
                w-full px-3 py-2 rounded-lg text-sm text-slate-100
                bg-slate-800/60 border border-white/8 placeholder-slate-600
                focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30
                transition-colors duration-150
              "
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={identity}
                onChange={e => setIdentity(e.target.value)}
                placeholder="identity (optional)"
                className="
                  flex-1 px-3 py-2 rounded-lg text-sm text-slate-100
                  bg-slate-800/60 border border-white/8 placeholder-slate-600
                  focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30
                  transition-colors duration-150
                "
              />
              <button
                type="submit"
                disabled={isCalling || !callee}
                className="
                  px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed
                  flex items-center gap-1.5 text-xs font-semibold text-white whitespace-nowrap
                  transition-all duration-150 cursor-pointer shadow-sm shadow-blue-900/40
                "
              >
                {isCalling
                  ? <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  : <Phone className="w-3.5 h-3.5" />
                }
                {isCalling ? "Calling…" : "Call"}
              </button>
            </div>
          </form>
        )}
      </div>

      <button
        onClick={onEndMeeting}
        disabled={isDisconnecting}
        aria-label="End meeting for all"
        className="
          w-full py-2.5 rounded-xl text-xs font-semibold text-white
          bg-red-900/60 hover:bg-red-800/80 border border-red-700/50
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all duration-200 cursor-pointer
          flex items-center justify-center gap-2
        "
      >
        <EndIcon className="w-3.5 h-3.5" />
        End Meeting for All
      </button>
    </div>
  );
}
