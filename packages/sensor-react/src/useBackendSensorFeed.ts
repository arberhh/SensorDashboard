import { useEffect, useState } from "react";

import { initialSensors, isSensorSnapshot, type TSensor } from "sensor-core";
import type { ConnectionStatus, OpenFeedSocket, SensorFeedResult } from "./feed";

const RETRY_INTERVAL_MS = 5000;

// Follows the WebSocket at /ws, which sends the full sensor array on connect
// and again on every tick. On a drop it flips to "error" and retries on a
// flat cadence. `sensors` is never cleared, so the last-known values stay on
// screen while reconnecting.
export function useBackendSensorFeed(
  enabled: boolean,
  openSocket: OpenFeedSocket,
): SensorFeedResult {
  const [sensors, setSensors] = useState<TSensor>(initialSensors);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    if (!enabled) return;

    let closeSocket: (() => void) | undefined;
    let retryId: ReturnType<typeof setTimeout> | undefined;

    function connect(): void {
      setStatus("connecting");
      closeSocket = openSocket({
        onMessage: (text) => {
          // Ignore a malformed frame; the next snapshot replaces it anyway.
          try {
            const snapshot: unknown = JSON.parse(text);
            if (!isSensorSnapshot(snapshot)) return;
            setSensors(snapshot);
            setStatus("connected");
          } catch {}
        },
        onClose: () => {
          setStatus("error");
          retryId = setTimeout(connect, RETRY_INTERVAL_MS);
        },
      });
    }

    connect();

    return () => {
      clearTimeout(retryId);
      closeSocket?.();
    };
  }, [enabled, openSocket]);

  return { sensors, status };
}
