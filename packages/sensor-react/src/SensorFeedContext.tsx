import React, { createContext, useContext, useMemo, useState } from "react";

import { useSensorFeed } from "./useSensorFeed";
import type { FeedMode, OpenFeedSocket, SensorFeedResult } from "./feed";

type SensorFeedContextValue = SensorFeedResult & {
  mode: FeedMode;
  toggleMode: () => void;
};

const SensorFeedContext = createContext<SensorFeedContextValue | null>(null);

type SensorFeedProviderProps = {
  // A module-level function: a new one on each render would reconnect the feed.
  openSocket: OpenFeedSocket;
  children: React.ReactNode;
};

export function SensorFeedProvider({ openSocket, children }: SensorFeedProviderProps) {
  const [mode, setMode] = useState<FeedMode>("local");
  const feed = useSensorFeed(mode, openSocket);

  const { sensors, status } = feed;
  const value = useMemo(
    () => ({
      sensors,
      status,
      mode,
      toggleMode: () => setMode((current) => (current === "local" ? "live" : "local")),
    }),
    [sensors, status, mode],
  );

  return <SensorFeedContext.Provider value={value}>{children}</SensorFeedContext.Provider>;
}

export function useSensorFeedContext(): SensorFeedContextValue {
  const context = useContext(SensorFeedContext);
  if (!context) throw new Error("useSensorFeedContext must be used within SensorFeedProvider");
  return context;
}
