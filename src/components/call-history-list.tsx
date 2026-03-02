"use client";

import { Phone, Video, Clock, RefreshCw, AlertCircle } from "lucide-react";
import type { RoomListItem } from "@/types/call";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "in-progress" || status === "active" || status === "connected";
  const isCompleted = status === "completed" || status === "closed";

  const color = isActive
    ? "text-emerald-400 bg-emerald-400/10"
    : isCompleted
    ? "text-slate-400 bg-slate-700/50"
    : "text-amber-400 bg-amber-400/10";

  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize ${color}`}>
      {status}
    </span>
  );
}

interface CallHistoryListProps {
  rooms: RoomListItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function CallHistoryList({ rooms, loading, error, onRefresh }: CallHistoryListProps) {
  return (
    <div
      className="rounded-2xl border border-white/8 overflow-hidden flex flex-col min-h-[480px]"
      style={{
        background: "linear-gradient(135deg, #16161F 0%, #111118 100%)",
        boxShadow: "0 0 60px rgba(59,130,246,0.04), 0 25px 50px rgba(0,0,0,0.4)",
      }}
    >
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-100">Call History</h2>
          <span className="text-xs text-slate-500 bg-slate-800/60 px-2.5 py-0.5 rounded-full">
            {rooms.length}
          </span>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh call history"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 disabled:opacity-40 transition-colors duration-150 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-16 text-center px-6">
            <AlertCircle className="w-8 h-8 text-red-500/60" />
            <p className="text-sm text-slate-500">Failed to load</p>
            <p className="text-xs text-slate-600">{error}</p>
            <button
              onClick={onRefresh}
              className="mt-1 text-xs text-blue-400 hover:text-blue-300 cursor-pointer transition-colors duration-150"
            >
              Try again
            </button>
          </div>
        ) : loading && rooms.length === 0 ? (
          <div className="flex items-center justify-center h-full gap-2 py-16 text-slate-500">
            <span className="w-4 h-4 rounded-full border-2 border-slate-600 border-t-slate-400 animate-spin" />
            <span className="text-sm">Loading...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-800/60 flex items-center justify-center">
              <Clock className="w-5 h-5 text-slate-600" />
            </div>
            <p className="text-sm text-slate-500">No rooms yet</p>
            <p className="text-xs text-slate-600">Rooms appear here after you start a call</p>
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            {rooms.map((room) => (
              <li
                key={room.id}
                className="px-5 py-3.5 flex items-center gap-3 hover:bg-white/[0.03] transition-colors duration-150"
              >
                <div className={`
                  w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
                  ${room.type_call === "video" ? "bg-purple-500/15" : "bg-blue-500/15"}
                `}>
                  {room.type_call === "video"
                    ? <Video className="w-4 h-4 text-purple-400" />
                    : <Phone className="w-4 h-4 text-blue-400" />
                  }
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 font-medium truncate">{room.name}</p>
                  {room.phone_number && (
                    <p className="text-xs text-slate-500 truncate">{room.phone_number}</p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <StatusBadge status={room.status} />
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    {room.duration != null && (
                      <span className="text-slate-500">{formatDuration(room.duration)}</span>
                    )}
                    <span>{formatTime(room.created_at)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
