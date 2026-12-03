import type { TSensor } from "sensor-core";

export type FeedMode = "local" | "live";
export type ConnectionStatus = "connecting" | "connected" | "error";

export type SensorFeedResult = {
  sensors: TSensor;
  status: ConnectionStatus;
};

// How a build opens its WebSocket to the backend: React Native has the
// browser's WebSocket, NitroUI its own class with listeners. It calls
// onMessage for each text frame and onClose once the socket fails or drops,
// and returns a function that closes the socket without calling either again.
export type OpenFeedSocket = (handlers: {
  onMessage: (text: string) => void;
  onClose: () => void;
}) => () => void;
