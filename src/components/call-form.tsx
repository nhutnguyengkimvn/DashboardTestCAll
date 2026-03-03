"use client";

import { Phone, Video } from "lucide-react";
import type { CallFormData } from "@/types/call";

interface CallFormProps {
  data: CallFormData;
  onChange: (field: keyof CallFormData, value: string) => void;
  onSubmit: () => void;
  onFillDefaults: (defaults: CallFormData) => void;
  loading: boolean;
}

interface FieldProps {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (v: string) => void;
}

function Field({ label, value, placeholder, type = "text", onChange }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full px-3 py-2.5 rounded-lg text-sm text-slate-100
          bg-slate-800/60 border border-white/8 placeholder-slate-600
          focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30
          transition-colors duration-150
        "
      />
    </div>
  );
}

const DEFAULT_WORKSPACE_ID = "447c0d66-ac2b-4120-8378-cf9858fc5af4";
const DEFAULT_IDENTITY = "f9deb6d0-55e7-4bed-9d36-482cad36b442";
const DEFAULT_PHONE = "8042221111";

export function CallForm({ data, onChange, onSubmit, onFillDefaults, loading }: CallFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const handleFillDefaults = () => {
    onFillDefaults({
      phoneNumber: DEFAULT_PHONE,
      roomName: crypto.randomUUID(),
      workspaceId: DEFAULT_WORKSPACE_ID,
      callerIdentity: DEFAULT_IDENTITY,
      calleeIdentity: crypto.randomUUID(),
      callType: data.callType,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {data.callType === "voice" && (
        <>
          <Field
            label="Phone Number"
            value={data.phoneNumber}
            placeholder="+12125551234"
            type="tel"
            onChange={(v) => onChange("phoneNumber", v)}
          />
          <Field
            label="Identity To (callee)"
            value={data.calleeIdentity}
            placeholder="user-id-of-callee"
            onChange={(v) => onChange("calleeIdentity", v)}
          />
        </>
      )}
      <Field
        label="Room Name"
        value={data.roomName}
        placeholder="my-room-1"
        onChange={(v) => onChange("roomName", v)}
      />
      <Field
        label="Workspace ID"
        value={data.workspaceId}
        placeholder="447c0d66-ac2b-4120-8378-cf9858fc5af4"
        onChange={(v) => onChange("workspaceId", v)}
      />
      <Field
        label="Caller Identity (optional)"
        value={data.callerIdentity}
        placeholder="agent-01"
        onChange={(v) => onChange("callerIdentity", v)}
      />

      <button
        type="button"
        onClick={handleFillDefaults}
        disabled={loading}
        className="
          w-full py-2 rounded-lg text-xs font-medium text-slate-400
          border border-white/8 bg-slate-800/40 hover:bg-slate-700/50 hover:text-slate-300
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all duration-150 cursor-pointer
        "
      >
        Fill defaults
      </button>

      <button
        type="submit"
        disabled={loading || (data.callType === "voice" && !data.phoneNumber) || !data.roomName || !data.workspaceId}
        className={`
          w-full mt-2 py-3.5 rounded-xl font-semibold text-sm text-white
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all duration-200 cursor-pointer
          focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
          flex items-center justify-center gap-2
          ${data.callType === "video"
            ? "bg-purple-600 hover:bg-purple-500 active:bg-purple-700 shadow-lg shadow-purple-900/30 focus-visible:ring-purple-500"
            : "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-lg shadow-blue-900/30 focus-visible:ring-blue-500"
          }
        `}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            {data.callType === "video" ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
            Start {data.callType === "video" ? "Video" : "Voice"} Call
          </>
        )}
      </button>
    </form>
  );
}
