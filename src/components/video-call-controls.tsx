"use client";

import { useState } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Users, ChevronDown } from "lucide-react";

interface VideoCallControlsProps {
  isMuted: boolean;
  isCameraOff: boolean;
  isDisconnecting: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onLeave: () => void;
  onEndMeeting: () => void;
}

export function VideoCallControls({
  isMuted, isCameraOff, isDisconnecting,
  onToggleMute, onToggleCamera, onLeave, onEndMeeting,
}: VideoCallControlsProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="flex items-center justify-center gap-3">
      <button
        onClick={onToggleMute}
        title={isMuted ? "Unmute" : "Mute"}
        className={`p-3 rounded-xl transition-all duration-200 cursor-pointer border ${
          isMuted
            ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
            : "bg-slate-700/60 text-slate-300 hover:bg-slate-600/60 border-white/8"
        }`}
      >
        {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      <button
        onClick={onToggleCamera}
        title={isCameraOff ? "Turn on camera" : "Turn off camera"}
        className={`p-3 rounded-xl transition-all duration-200 cursor-pointer border ${
          isCameraOff
            ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
            : "bg-slate-700/60 text-slate-300 hover:bg-slate-600/60 border-white/8"
        }`}
      >
        {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
      </button>

      {/* Leave / End dropdown */}
      <div className="relative">
        {showMenu && <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />}
        <div className="flex rounded-xl overflow-hidden shadow-lg shadow-red-900/30 z-20 relative">
          <button
            onClick={() => { setShowMenu(false); onLeave(); }}
            disabled={isDisconnecting}
            className="flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-500 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" />
            Leave
          </button>
          <button
            onClick={() => setShowMenu(v => !v)}
            disabled={isDisconnecting}
            className="flex items-center px-2 py-3 bg-red-700 hover:bg-red-600 text-white border-l border-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${showMenu ? "rotate-180" : ""}`} />
          </button>
        </div>

        {showMenu && (
          <div
            className="absolute bottom-full mb-1.5 right-0 z-20 w-44 rounded-xl overflow-hidden border border-white/10 shadow-xl shadow-black/50"
            style={{ background: "linear-gradient(135deg, #1e1e2a 0%, #16161f 100%)" }}
          >
            <button
              onClick={() => { setShowMenu(false); onLeave(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <PhoneOff className="w-4 h-4 text-slate-400" />
              Leave call
            </button>
            <div className="h-px bg-white/6 mx-3" />
            <button
              onClick={() => { setShowMenu(false); onEndMeeting(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors duration-150 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              End for all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
