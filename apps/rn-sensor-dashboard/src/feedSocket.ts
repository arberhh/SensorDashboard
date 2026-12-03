import { BACKEND_WS_URL } from "@/config";
import type { OpenFeedSocket } from "sensor-react";

// The backend feed on React Native's WebSocket.
export const openFeedSocket: OpenFeedSocket = ({ onMessage, onClose }) => {
  const socket = new WebSocket(`${BACKEND_WS_URL}/ws`);
  socket.onmessage = (event) => {
    if (typeof event.data === "string") onMessage(event.data);
  };
  // A failed or dropped socket always ends in close, so no onerror.
  socket.onclose = onClose;

  return () => {
    // close() is async, so unhook both: a late frame or close must not touch state.
    socket.onmessage = null;
    socket.onclose = null;
    socket.close();
  };
};
