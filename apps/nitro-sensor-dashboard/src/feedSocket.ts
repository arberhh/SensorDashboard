import { WebSocket } from "nitro-networking";
import type { OpenFeedSocket } from "sensor-react";

import { BACKEND_WS_URL } from "./config";

// The backend feed on NitroUI's WebSocket. A closed one can't reopen, so
// every call makes a new socket.
export const openFeedSocket: OpenFeedSocket = ({ onMessage, onClose }) => {
  const socket = new WebSocket(`${BACKEND_WS_URL}/ws`);
  const listeners = [
    socket.addOnMessageReceivedListener((data) => {
      if (typeof data === "string") onMessage(data);
    }),
    // A failed or dropped socket always ends in closed, so no error listener.
    socket.addOnClosedListener(onClose),
  ];

  return () => {
    // Unhook first: our own close must not report a drop.
    for (const listener of listeners) listener.remove();
    socket.close();
  };
};
