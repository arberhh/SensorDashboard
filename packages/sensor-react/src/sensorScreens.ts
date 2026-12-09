import { useMemo, useState } from "react";

import {
  filterSensorsByType,
  filterSimilarSensors,
  type Sensor,
  type SortDirection,
  type SortField,
  type TypeFilter,
} from "sensor-core";
import type { ConnectionStatus } from "./feed";
import { formatDeviation, getTypeStyle } from "./sensorDisplay";
import { useSensorFeedContext } from "./SensorFeedContext";
import theme from "./theme";
import { useSensorSort } from "./useSensorSort";

// What the two screens do apart from drawing, so every React build shows the
// same chips, rows and texts and only its views differ.

export const TYPE_FILTERS: { filter: TypeFilter; label: string }[] = [
  { filter: "all", label: "All" },
  { filter: "temperature", label: "Temperature" },
  { filter: "humidity", label: "Humidity" },
];
export const SORT_FIELDS: { field: SortField; label: string }[] = [
  { field: "trend", label: "TREND" },
  { field: "name", label: "NAME" },
];
export const SORT_DIRECTIONS: { direction: SortDirection; label: string }[] = [
  { direction: "asc", label: "Asc ↑" },
  { direction: "desc", label: "Desc ↓" },
];

// The header toggle's dot.
export const STATUS_COLORS: Record<ConnectionStatus, string> = {
  connected: theme.colors.statusConnected,
  connecting: theme.colors.statusConnecting,
  error: theme.colors.statusOffline,
};

// The home screen: the feed, sorted, then filtered by type.
export function useSensorList() {
  const { sensors } = useSensorFeedContext();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const { activeSort, ordered, pressSort } = useSensorSort(sensors);

  const filteredSensors = useMemo(
    () => filterSensorsByType(ordered, typeFilter),
    [ordered, typeFilter],
  );

  // Pressing the active filter toggles it back off (to "all"); pressing
  // "all" while already on "all" is still a no-op.
  function toggleTypeFilter(filter: TypeFilter): void {
    setTypeFilter((current) => (current === filter ? "all" : filter));
  }

  return { sensors: filteredSensors, typeFilter, toggleTypeFilter, activeSort, pressSort };
}

// The detail screen: one sensor and the others of its type, with the same
// sort as the home screen over those only. `sensor` is undefined for an
// unknown id.
export function useSensorDetail(sensorId: number) {
  const { sensors } = useSensorFeedContext();
  const sensor = sensors.find((s) => s.id === sensorId);
  const others = useMemo(
    () => (sensor ? filterSimilarSensors(sensors, sensor) : []),
    [sensors, sensor],
  );
  const { activeSort, ordered: similarSensors, pressSort } = useSensorSort(others);

  return { sensor, similarSensors, activeSort, pressSort };
}

// The "Sensor Details" card, top to bottom.
export function sensorDetailRows(sensor: Sensor): { label: string; value: string }[] {
  return [
    { label: "Sensor ID", value: sensor.sensorId },
    { label: "Type", value: getTypeStyle(sensor.type).label },
    { label: "Unit", value: sensor.unit },
    { label: "Deviation", value: formatDeviation(sensor.deviationPercent) },
  ];
}

export function noSimilarSensorsText(sensor: Sensor): string {
  return `No other ${getTypeStyle(sensor.type).label.toLowerCase()} sensors`;
}

export function sensorNotFoundText(sensorId: number): string {
  return `No sensor with ID ${sensorId} exists in the current dataset.`;
}
