"use client";

import { Phone, Video } from "lucide-react";
import type { CallType } from "@/types/call";

interface CallTypeToggleProps {
  value: CallType;
  onChange: (type: CallType) => void;
  disabled?: boolean;
}

export function CallTypeToggle({ value, onChange, disabled }: CallTypeToggleProps) {
  return (
    <div className="flex rounded-xl overflow-hidden border border-white/10 bg-slate-800/40">
      <button
        type="button"
        onClick={() => onChange("voice")}
        disabled={disabled}
        aria-pressed={value === "voice"}
        className={`
          flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium
          transition-all duration-200 cursor-pointer disabled:cursor-not-allowed
          ${value === "voice"
            ? "bg-blue-600 text-white"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
          }
        `}
      >
        <Phone className="w-4 h-4" />
        Voice
      </button>
      <button
        type="button"
        onClick={() => onChange("video")}
        disabled={disabled}
        aria-pressed={value === "video"}
        className={`
          flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium
          transition-all duration-200 cursor-pointer disabled:cursor-not-allowed
          ${value === "video"
            ? "bg-purple-600 text-white"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
          }
        `}
      >
        <Video className="w-4 h-4" />
        Video
      </button>
    </div>
  );
}
