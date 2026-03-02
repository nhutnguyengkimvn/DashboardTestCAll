"use client";

import dynamic from "next/dynamic";

const CallRoomPanel = dynamic(
  () => import("@/components/call-room-panel").then((m) => m.CallRoomPanel),
  { ssr: false }
);

export function CallRoomPanelClient() {
  return <CallRoomPanel />;
}
