export type CallState =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnecting"
  | "error";

export type CallType = "voice" | "video";

export interface CallFormData {
  workspaceId: string;
  callerIdentity: string;
  calleeIdentity: string;
  roomName: string;
  phoneNumber: string;
  callType: CallType;
}

export interface RoomResponse {
  id: string;
  name: string;
  sid?: string;
  status?: string;
  room_call_id?: string;
}

export interface CallRecord {
  id: string;
  type: CallType;
  phoneNumber: string;
  roomName: string;
  startedAt: Date;
  duration: number;
  status: "completed" | "failed";
}

export interface RoomListItem {
  id: string;
  name: string;
  type_call: CallType;
  status: string;
  created_at: string;
  ended_at?: string;
  duration?: number;
  phone_number?: string;
}

export interface CallParticipant {
  id: string;
  room_call_id: string;
  callee: string;
  caller?: string;
  call_sid?: string;
  status?: string;
}

export interface RoomsPage {
  rooms: RoomListItem[];
  total: number;
  page: number;
  limit: number;
}
