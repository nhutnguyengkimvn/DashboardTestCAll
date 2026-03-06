"use client";

import { useEffect, useRef } from "react";
import { UserX } from "lucide-react";
import type { RemoteParticipant, LocalParticipant, VideoTrack, AudioTrack } from "twilio-video";

interface Props {
  participant: RemoteParticipant | LocalParticipant;
  isLocal?: boolean;
  onKick?: () => void;
}

export function VideoParticipant({ participant, isLocal, onKick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const attachTrack = (track: VideoTrack | AudioTrack) => {
      const el = track.attach() as HTMLVideoElement | HTMLAudioElement;
      if (el instanceof HTMLVideoElement) {
        el.style.width = "100%";
        el.style.height = "100%";
        el.style.objectFit = "cover";
        container.appendChild(el);
      }
    };

    const detachTrack = (track: VideoTrack | AudioTrack) => {
      track.detach().forEach((el) => el.remove());
    };

    if (isLocal) {
      const lp = participant as LocalParticipant;
      lp.videoTracks.forEach(pub => pub.track && attachTrack(pub.track));
      return () => { container.querySelectorAll("video").forEach(el => el.remove()); };
    }

    const rp = participant as RemoteParticipant;
    rp.tracks.forEach(pub => pub.isSubscribed && pub.track && attachTrack(pub.track as VideoTrack | AudioTrack));
    rp.on("trackSubscribed", attachTrack as any);
    rp.on("trackUnsubscribed", detachTrack as any);

    return () => {
      rp.off("trackSubscribed", attachTrack as any);
      rp.off("trackUnsubscribed", detachTrack as any);
      container.querySelectorAll("video, audio").forEach(el => el.remove());
    };
  }, [participant, isLocal]);

  return (
    <div className="group relative rounded-xl overflow-hidden bg-slate-900 aspect-video border border-white/10">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-xs text-slate-200">
        {isLocal ? "You" : participant.identity}
      </div>
      {!isLocal && onKick && (
        <button
          onClick={onKick}
          title="Kick participant"
          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 backdrop-blur-sm text-slate-400 hover:text-red-400 hover:bg-red-900/30 transition-all duration-150 cursor-pointer opacity-0 group-hover:opacity-100"
        >
          <UserX className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
