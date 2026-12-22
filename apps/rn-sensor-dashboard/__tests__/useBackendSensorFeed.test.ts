/**
 * @format
 */

import { act, renderHook } from "@testing-library/react-native";

import { openFeedSocket } from "@/feedSocket";
import { useBackendSensorFeed } from "sensor-react";
import { initialSensors } from "sensor-core";

class FakeSocket {
  static created: FakeSocket[] = [];
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  close = jest.fn();

  constructor(public url: string) {
    FakeSocket.created.push(this);
  }
}

function latestSocket(): FakeSocket {
  return FakeSocket.created[FakeSocket.created.length - 1];
}

describe("useBackendSensorFeed", () => {
  beforeEach(() => {
    FakeSocket.created = [];
    Object.defineProperty(globalThis, "WebSocket", {
      value: FakeSocket,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("a snapshot replaces the sensors and marks the feed connected", async () => {
    const { result } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));
    const snapshot = initialSensors.slice(0, 2);

    await act(async () => latestSocket().onmessage?.({ data: JSON.stringify(snapshot) }));

    expect(latestSocket().url).toMatch(/\/ws$/);
    expect(result.current.status).toBe("connected");
    expect(result.current.sensors).toEqual(snapshot);
  });

  test.each([
    "not json",
    "null",
    "[]",
    '{"error":"nope"}',
    "[null]",
    '[{"id":1,"name":"no readings"}]',
  ])("a malformed frame (%s) is ignored", async (data) => {
    const { result } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));

    await act(async () => latestSocket().onmessage?.({ data }));

    expect(result.current.status).toBe("connecting");
    expect(result.current.sensors).toBe(initialSensors);
  });

  test("a closed socket sets 'error', keeps the sensors and reconnects after 5s", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));
    const closed = latestSocket();

    await act(async () => closed.onclose?.());
    expect(result.current.status).toBe("error");
    expect(result.current.sensors).toBe(initialSensors);

    await act(async () => jest.advanceTimersByTime(5000));
    expect(latestSocket()).not.toBe(closed);
    expect(result.current.status).toBe("connecting");
  });

  test("a socket silent for 12s is closed, sets 'error' and reconnects after 5s", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));
    const silent = latestSocket();
    const snapshot = initialSensors.slice(0, 2);
    await act(async () => silent.onmessage?.({ data: JSON.stringify(snapshot) }));

    await act(async () => jest.advanceTimersByTime(12000));
    expect(silent.close).toHaveBeenCalled();
    expect(result.current.status).toBe("error");
    expect(result.current.sensors).toEqual(snapshot);

    await act(async () => jest.advanceTimersByTime(5000));
    expect(latestSocket()).not.toBe(silent);
    expect(result.current.status).toBe("connecting");
  });

  test("each snapshot restarts the 12s silence limit", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));
    const socket = latestSocket();
    const data = JSON.stringify(initialSensors);

    await act(async () => jest.advanceTimersByTime(10000));
    await act(async () => socket.onmessage?.({ data }));
    await act(async () => jest.advanceTimersByTime(10000));

    expect(latestSocket()).toBe(socket);
    expect(result.current.status).toBe("connected");
  });

  test("unmounting closes the socket without scheduling a retry", async () => {
    jest.useFakeTimers();
    const { unmount } = await renderHook(() => useBackendSensorFeed(true, openFeedSocket));
    const socket = latestSocket();
    const socketsBefore = FakeSocket.created.length;

    await act(async () => unmount());
    await act(async () => jest.advanceTimersByTime(20000));

    expect(socket.close).toHaveBeenCalled();
    expect(socket.onmessage).toBeNull();
    expect(socket.onclose).toBeNull();
    expect(FakeSocket.created).toHaveLength(socketsBefore);
  });

  test("does nothing while disabled", async () => {
    await renderHook(() => useBackendSensorFeed(false, openFeedSocket));
    expect(FakeSocket.created).toHaveLength(0);
  });
});
