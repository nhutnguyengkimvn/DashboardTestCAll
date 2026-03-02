"use client";

import dynamic from "next/dynamic";

const JoinVideoPanel = dynamic(
  () => import("@/components/join-video-panel").then(m => m.JoinVideoPanel),
  { ssr: false }
);

export function JoinVideoPanelClient() {
  return <JoinVideoPanel />;
}
