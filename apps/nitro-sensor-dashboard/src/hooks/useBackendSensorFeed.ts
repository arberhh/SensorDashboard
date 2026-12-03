import { useEffect, useState } from "react";
import { WebSocket, type ListenerSubscription } from "nitro-networking";

import { BACKEND_WS_URL } from "../config";
import { initialSensors, isSensorSnapshot, type TSensor } from "sensor-core";
import type { ConnectionStatus, SensorFeedResult } from "../types/feed";

const RETRY_INTERVAL_MS = 5000;

// Follows the WebSocket at /ws, which sends the full sensor array on connect
// and again on every tick. On a drop it flips to "error" and retries on a
// flat cadence. `sensors` is never cleared, so the last-known values stay on
// screen while reconnecting.
export function useBackendSensorFeed(enabled: boolean): SensorFeedResult {
  const [sensors, setSensors] = useState<TSensor>(initialSensors);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    if (!enabled) return;

    let socket: WebSocket | null = null;
    let listeners: ListenerSubscription[] = [];
    let retryId: ReturnType<typeof setTimeout> | undefined;

    function connect(): void {
      setStatus("connecting");
      // A closed NitroUI socket can't reopen, so each attempt makes a new one.
      socket = new WebSocket(`${BACKEND_WS_URL}/ws`);
      listeners = [
        socket.addOnMessageReceivedListener((data) => {
          if (typeof data !== "string") return;
          // Ignore a malformed frame; the next snapshot replaces it anyway.
          try {
            const snapshot: unknown = JSON.parse(data);
            if (!isSensorSnapshot(snapshot)) return;
            setSensors(snapshot);
            setStatus("connected");
          } catch {}
        }),
        // A failed or dropped socket always ends in closed, so no error listener.
        socket.addOnClosedListener(() => {
          setStatus("error");
          retryId = setTimeout(connect, RETRY_INTERVAL_MS);
        }),
      ];
    }

    connect();

    return () => {
      clearTimeout(retryId);
      // Unhook first: our own close must not schedule a retry.
      for (const listener of listeners) listener.remove();
      socket?.close();
    };
  }, [enabled]);

  return { sensors, status };
}
