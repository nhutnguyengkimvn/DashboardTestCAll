import type { RoomResponse, RoomListItem, CallType } from "@/types/call";

const BASE_URL = "http://localhost:4346";

const headers = { "Content-Type": "application/json" };
const opts: RequestInit = { headers, credentials: "include" };

export async function fetchVideoToken(workspaceId: string, identity: string, roomName: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/calls/token/video`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, identity, room_name: roomName }),
  });
  if (!res.ok) throw new Error(`Video token fetch failed: ${res.status}`);
  const body = await res.json();
  return body.data.token;
}

export async function fetchVoiceToken(workspaceId: string, identity: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/calls/token/voice`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id:workspaceId, identity }),
  });
  if (!res.ok) throw new Error(`Token fetch failed: ${res.status}`);
  const body = await res.json();
  return body.data.token;
}

export async function createRoom(workspaceId: string, name: string, typeCall: CallType = "voice"): Promise<RoomResponse> {
  const res = await fetch(`${BASE_URL}/sessions/rooms`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, name, type_call: typeCall }),
  });
  if (!res.ok) throw new Error(`Create room failed: ${res.status}`);
  const body = await res.json();
  return body.data;
}

export async function leaveRoom(roomId: string, workspaceId: string, identity: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/leave`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, identity }),
  });
  if (!res.ok) throw new Error(`Leave room failed: ${res.status}`);
}

export async function endRoom(roomId: string, workspaceId: string, identity: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/end`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, identity }),
  });
  if (!res.ok) throw new Error(`End room failed: ${res.status}`);
}

export async function inviteParticipant(
  roomId: string,
  workspaceId: string,
  callee: string,
  callerIdentity: string,
  calleeIdentity: string,
): Promise<import("@/types/call").CallParticipant> {
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/participants/invite`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, callee, caller_identity: callerIdentity, callee_identity: calleeIdentity }),
  });
  if (!res.ok) throw new Error(`Invite failed: ${res.status}`);
  const body = await res.json();
  return body.data ?? body;
}

export async function fetchRoomParticipants(roomId: string, workspaceId: string): Promise<import("@/types/call").CallParticipant[]> {
  const params = new URLSearchParams({ workspace_id: workspaceId });
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/participants?${params}`, opts);
  if (!res.ok) throw new Error(`Fetch participants failed: ${res.status}`);
  const body = await res.json();
  const data = body.data;
  return Array.isArray(data) ? data : (data?.participants ?? data?.items ?? []);
}

export async function kickParticipant(roomId: string, workspaceId: string, participantId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/participants/kick`, {
    ...opts,
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, participant_id: participantId }),
  });
  if (!res.ok) throw new Error(`Kick failed: ${res.status}`);
}

export async function holdParticipant(
  roomId: string,
  participantId: string,
  workspaceId: string,
  hold: boolean,
): Promise<void> {
  const res = await fetch(`${BASE_URL}/sessions/rooms/${roomId}/participants/${participantId}/hold`, {
    ...opts,
    method: "PUT",
    body: JSON.stringify({ workspace_id: workspaceId, hold }),
  });
  if (!res.ok) throw new Error(`Hold failed: ${res.status}`);
}

export async function fetchRooms(workspaceId: string, page = 1, limit = 50): Promise<RoomListItem[]> {
  const params = new URLSearchParams({ workspace_id: workspaceId, page: String(page), limit: String(limit) });
  const res = await fetch(`${BASE_URL}/sessions/rooms?${params}`, opts);
  if (!res.ok) throw new Error(`Fetch rooms failed: ${res.status}`);
  const body = await res.json();
  // Handle both array and paginated envelope shapes
  const data = body.data;
  return Array.isArray(data) ? data : (data?.rooms ?? data?.items ?? []);
}
