import { useEffect, useState } from "react";

import { initialSensors, isSensorSnapshot, type TSensor } from "sensor-core";
import type { ConnectionStatus, OpenFeedSocket, SensorFeedResult } from "./feed";

const RETRY_INTERVAL_MS = 5000;
// Two of the server's 5s ticks and some slack.
const SILENCE_LIMIT_MS = 12000;

// Follows the WebSocket at /ws, which sends the full sensor array on connect
// and again on every tick. On a drop it flips to "error" and retries on a
// flat cadence. A socket that goes silent counts as dropped: a lost network or
// a hung server often sends no close, and the feed would stay "connected" on
// old readings. `sensors` is never cleared, so the last-known values stay on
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
    let silenceId: ReturnType<typeof setTimeout> | undefined;

    function drop(): void {
      clearTimeout(silenceId);
      setStatus("error");
      retryId = setTimeout(connect, RETRY_INTERVAL_MS);
    }

    function watchForSilence(): void {
      clearTimeout(silenceId);
      silenceId = setTimeout(() => {
        closeSocket?.();
        drop();
      }, SILENCE_LIMIT_MS);
    }

    function connect(): void {
      setStatus("connecting");
      watchForSilence();
      closeSocket = openSocket({
        onMessage: (text) => {
          // Ignore a malformed frame; the next snapshot replaces it anyway.
          try {
            const snapshot: unknown = JSON.parse(text);
            if (!isSensorSnapshot(snapshot)) return;
            setSensors(snapshot);
            setStatus("connected");
            watchForSilence();
          } catch {}
        },
        onClose: drop,
      });
    }

    connect();

    return () => {
      clearTimeout(retryId);
      clearTimeout(silenceId);
      closeSocket?.();
    };
  }, [enabled, openSocket]);

  return { sensors, status };
}
