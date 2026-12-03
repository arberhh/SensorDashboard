import { useBackendSensorFeed } from "./useBackendSensorFeed";
import { useLocalSensorFeed } from "./useLocalSensorFeed";
import type { FeedMode, OpenFeedSocket, SensorFeedResult } from "./feed";

// Both hooks are always called (rules of hooks); each is a no-op while its
// mode isn't active.
export function useSensorFeed(mode: FeedMode, openSocket: OpenFeedSocket): SensorFeedResult {
  const local = useLocalSensorFeed(mode === "local");
  const backend = useBackendSensorFeed(mode === "live", openSocket);
  return mode === "local" ? local : backend;
}
