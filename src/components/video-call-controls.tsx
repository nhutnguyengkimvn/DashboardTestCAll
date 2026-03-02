"use client";

import { Mic, MicOff, Video, VideoOff, PhoneOff, Users } from "lucide-react";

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

      <button
        onClick={onLeave}
        disabled={isDisconnecting}
        title="Leave"
        className="p-3 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 disabled:opacity-40 transition-all duration-200 cursor-pointer"
      >
        <PhoneOff className="w-5 h-5" />
      </button>

      <button
        onClick={onEndMeeting}
        disabled={isDisconnecting}
        title="End for all"
        className="p-3 rounded-xl bg-red-700/30 text-red-300 border border-red-600/40 hover:bg-red-700/50 disabled:opacity-40 transition-all duration-200 cursor-pointer flex items-center gap-1.5 text-xs font-medium"
      >
        <Users className="w-4 h-4" />
        End
      </button>
    </div>
  );
}
