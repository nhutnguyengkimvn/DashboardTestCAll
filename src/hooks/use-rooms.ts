"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchRooms } from "@/lib/api-client";
import type { RoomListItem } from "@/types/call";

interface UseRoomsResult {
  rooms: RoomListItem[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useRooms(workspaceId: string): UseRoomsResult {
  const [rooms, setRooms] = useState<RoomListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRooms(workspaceId);
      setRooms(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load rooms");
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => { load(); }, [load]);

  return { rooms, loading, error, refresh: load };
}
