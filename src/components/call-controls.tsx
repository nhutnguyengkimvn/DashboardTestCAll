"use client";

import { useState } from "react";
import { Mic, MicOff, Phone, Pause, Play, UserX, ChevronDown, PhoneOff, Users, UserPlus, X } from "lucide-react";

interface CallControlsProps {
  callee: string;
  isMuted: boolean;
  isMainOnHold: boolean;
  isMainCalleeKicked: boolean;
  isDisconnecting: boolean;
  onToggleMute: () => void;
  onMainHold: () => void;
  onMainKick: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
  onInvite: (callee: string, callerIdentity: string, calleeIdentity: string) => Promise<void>;
}

export function CallControls({
  callee, isMuted, isMainOnHold, isMainCalleeKicked, isDisconnecting,
  onToggleMute, onMainHold, onMainKick, onLeave, onEndMeeting, onInvite,
}: CallControlsProps) {
  const [showLeaveMenu, setShowLeaveMenu] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteCallee, setInviteCallee] = useState("");
  const [inviteIdentity, setInviteIdentity] = useState("");
  const [inviteCalleeIdentity, setInviteCalleeIdentity] = useState("");
  const [isCalling, setIsCalling] = useState(false);

  const digits = callee.replace(/\D/g, "");
  const initials = digits.slice(-2);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCallee) return;
    setIsCalling(true);
    try {
      await onInvite(inviteCallee, inviteIdentity, inviteCalleeIdentity);
      setInviteCallee("");
      setInviteIdentity("");
      setInviteCalleeIdentity("");
      setShowInvite(false);
    } finally {
      setIsCalling(false);
    }
  };

  const fillInviteDefaults = () => {
    setInviteCallee("+18042221111");
    setInviteIdentity("f9deb6d0-55e7-4bed-9d36-482cad36b442");
    setInviteCalleeIdentity(crypto.randomUUID());
  };

  return (
    <div className="space-y-3">
      {/* Mute + Leave dropdown row — top */}
      <div className="flex items-center justify-center gap-3">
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
          {isMuted ? <MicOff className="w-5 h-5 text-amber-400" /> : <Mic className="w-5 h-5 text-slate-300" />}
        </button>

        {/* Leave / End dropdown */}
        <div className="relative">
          {showLeaveMenu && (
            <div className="fixed inset-0 z-10" onClick={() => setShowLeaveMenu(false)} />
          )}
          <div className="flex rounded-xl overflow-hidden shadow-lg shadow-red-900/30 z-20 relative">
            <button
              onClick={() => { setShowLeaveMenu(false); onLeave(); }}
              disabled={isDisconnecting}
              aria-label="Leave call"
              className="
                flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-500
                text-white text-sm font-medium
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-colors duration-150 cursor-pointer
              "
            >
              <PhoneOff className="w-4 h-4" />
              Leave
            </button>
            <button
              onClick={() => setShowLeaveMenu(v => !v)}
              disabled={isDisconnecting}
              aria-label="More leave options"
              className="
                flex items-center px-2 py-3 bg-red-700 hover:bg-red-600
                text-white border-l border-red-500/50
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-colors duration-150 cursor-pointer
              "
            >
              <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${showLeaveMenu ? "rotate-180" : ""}`} />
            </button>
          </div>

          {showLeaveMenu && (
            <div className="absolute top-full mt-1.5 right-0 z-20 w-44 rounded-xl overflow-hidden border border-white/10 shadow-xl shadow-black/50"
              style={{ background: "linear-gradient(135deg, #1e1e2a 0%, #16161f 100%)" }}
            >
              <button
                onClick={() => { setShowLeaveMenu(false); onLeave(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors duration-150 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4 text-slate-400" />
                Leave call
              </button>
              <div className="h-px bg-white/6 mx-3" />
              <button
                onClick={() => { setShowLeaveMenu(false); onEndMeeting(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors duration-150 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                End for all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Call Participant button — top */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowInvite(v => !v)}
          className="
            w-full py-2 rounded-xl text-xs font-medium cursor-pointer
            flex items-center justify-center gap-2 border border-white/8
            bg-slate-800/40 hover:bg-slate-700/50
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
              value={inviteCallee}
              onChange={e => setInviteCallee(e.target.value)}
              placeholder="+84901234567"
              autoFocus
              className="
                w-full px-3 py-2 rounded-lg text-sm text-slate-100
                bg-slate-800/60 border border-white/8 placeholder-slate-600
                focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30
                transition-colors duration-150
              "
            />
            <input
              type="text"
              value={inviteCalleeIdentity}
              onChange={e => setInviteCalleeIdentity(e.target.value)}
              placeholder="Identity To (callee)"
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
                value={inviteIdentity}
                onChange={e => setInviteIdentity(e.target.value)}
                placeholder="Caller identity (optional)"
                className="
                  flex-1 px-3 py-2 rounded-lg text-sm text-slate-100
                  bg-slate-800/60 border border-white/8 placeholder-slate-600
                  focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30
                  transition-colors duration-150
                "
              />
              <button
                type="submit"
                disabled={isCalling || !inviteCallee}
                className="
                  px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500
                  disabled:opacity-40 disabled:cursor-not-allowed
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
            <button
              type="button"
              onClick={fillInviteDefaults}
              className="
                w-full py-1.5 rounded-lg text-xs font-medium text-slate-500
                border border-white/6 bg-slate-800/30 hover:bg-slate-700/40 hover:text-slate-400
                transition-all duration-150 cursor-pointer
              "
            >
              Fill defaults
            </button>
          </form>
        )}
      </div>

      {/* Main participant card — hidden after callee is kicked */}
      {!isMainCalleeKicked && <div className={`
        flex flex-col gap-3 p-3 rounded-xl border transition-all duration-200
        ${isMainOnHold
          ? "bg-amber-500/5 border-amber-500/25"
          : "bg-slate-800/50 border-white/8"
        }
      `}>
        <div className="flex items-center gap-2.5">
          <div className={`
            w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
            text-xs font-semibold tabular-nums
            ${isMainOnHold ? "bg-amber-500/20 text-amber-400" : "bg-blue-600/20 text-blue-400"}
          `}>
            {initials || <Phone className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-200 truncate">{callee || "Unknown"}</p>
            <p className="text-xs text-slate-500 mt-0.5">Current participant</p>
          </div>
          <span className={`
            flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0
            ${isMainOnHold ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}
          `}>
            <span className={`w-1 h-1 rounded-full ${isMainOnHold ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
            {isMainOnHold ? "Hold" : "Live"}
          </span>
        </div>

        {/* Hold + Kick for main participant */}
        <div className="flex gap-1.5">
          <button
            onClick={onMainHold}
            aria-label={isMainOnHold ? "Resume" : "Hold"}
            className={`
              flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg
              text-xs font-medium transition-all duration-150 cursor-pointer
              ${isMainOnHold
                ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30"
                : "bg-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-white/6"
              }
            `}
          >
            {isMainOnHold ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isMainOnHold ? "Resume" : "Hold"}
          </button>

          <button
            onClick={onMainKick}
            disabled={isDisconnecting}
            aria-label="Kick main participant"
            className="
              flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg
              text-xs font-medium border border-white/6
              bg-slate-700/60 text-slate-400
              hover:text-red-400 hover:bg-red-900/20 hover:border-red-500/30
              transition-all duration-150 cursor-pointer disabled:opacity-50
            "
          >
            <UserX className="w-3.5 h-3.5" />
            Kick
          </button>
        </div>
      </div>}
    </div>
  );
}
