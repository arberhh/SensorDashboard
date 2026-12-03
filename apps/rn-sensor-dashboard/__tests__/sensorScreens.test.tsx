/**
 * @format
 */

import React from "react";
import { act, renderHook } from "@testing-library/react-native";

import { initialSensors } from "sensor-core";
import {
  noSimilarSensorsText,
  sensorDetailRows,
  sensorNotFoundText,
  SensorFeedProvider,
  useSensorDetail,
  useSensorList,
} from "sensor-react";

// LOCAL mode never opens the socket.
const openSocket = () => () => {};

function wrapper({ children }: { children: React.ReactNode }) {
  return <SensorFeedProvider openSocket={openSocket}>{children}</SensorFeedProvider>;
}

const temperature = initialSensors.find((sensor) => sensor.type === "temperature")!;

describe("useSensorList", () => {
  test("starts with every sensor and no filter", async () => {
    const { result } = await renderHook(() => useSensorList(), { wrapper });

    expect(result.current.typeFilter).toBe("all");
    expect(result.current.sensors).toHaveLength(initialSensors.length);
  });

  test("a type filter keeps that type, and pressing it again clears it", async () => {
    const { result } = await renderHook(() => useSensorList(), { wrapper });

    await act(async () => result.current.toggleTypeFilter("humidity"));
    expect(result.current.typeFilter).toBe("humidity");
    expect(result.current.sensors.every((sensor) => sensor.type === "humidity")).toBe(true);

    await act(async () => result.current.toggleTypeFilter("humidity"));
    expect(result.current.typeFilter).toBe("all");
    expect(result.current.sensors).toHaveLength(initialSensors.length);
  });
});

describe("useSensorDetail", () => {
  test("returns the sensor and the others of its type, without the sensor itself", async () => {
    const { result } = await renderHook(() => useSensorDetail(temperature.id), { wrapper });

    expect(result.current.sensor?.id).toBe(temperature.id);
    expect(result.current.similarSensors.length).toBeGreaterThan(0);
    expect(result.current.similarSensors.every((s) => s.type === "temperature")).toBe(true);
    expect(result.current.similarSensors.some((s) => s.id === temperature.id)).toBe(false);
  });

  test("an unknown id gives no sensor and no similar sensors", async () => {
    const { result } = await renderHook(() => useSensorDetail(-1), { wrapper });

    expect(result.current.sensor).toBeUndefined();
    expect(result.current.similarSensors).toEqual([]);
  });
});

describe("detail screen texts", () => {
  test("the details card lists id, type, unit and deviation", () => {
    const sensor = { ...temperature, deviationPercent: 4.2 };

    expect(sensorDetailRows(sensor)).toEqual([
      { label: "Sensor ID", value: sensor.sensorId },
      { label: "Type", value: "Temperature" },
      { label: "Unit", value: sensor.unit },
      { label: "Deviation", value: "+4.20%" },
    ]);
  });

  test("the empty and not-found texts name the type and the id", () => {
    expect(noSimilarSensorsText(temperature)).toBe("No other temperature sensors");
    expect(sensorNotFoundText(7)).toBe("No sensor with ID 7 exists in the current dataset.");
  });
});
