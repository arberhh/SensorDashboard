import { useLayoutEffect, useMemo, useState } from "react";
import { useNavigation } from "nitro-ui-navigation";
import {
  createListDataSource,
  List,
  Text,
  useSafeAreaInsets,
  View,
  type ListItem,
  type ListRenderers,
} from "nitro-ui-renderer";

import Header from "../components/Header";
import { SortGroups } from "../components/SortChips";
import { useSensorFeedContext } from "../context/SensorFeedContext";
import { useSensorSort } from "../hooks/useSensorSort";
import type { RootStackNavigation, RootStackParamList } from "../navigation/routes";
import theme from "../theme";
import {
  filterSimilarSensors,
  type ActiveSort,
  type Sensor,
  type SortDirection,
  type SortField,
} from "sensor-core";
import { formatDeviation, getLocationIcon, getTypeStyle } from "../utils/sensorDisplay";

type SensorDetailScreenProps = { route: { params: RootStackParamList["SensorDetail"] } };

type Summary = {
  sensor: Sensor;
  similarCount: number;
  activeSort: ActiveSort;
  onPressSort: (field: SortField, direction: SortDirection) => void;
};

// NitroUI's List has no header or empty slot, so they are rows of their own type.
type Rows = { summary: Summary; sensor: Sensor; empty: string };

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <>
      <View
        layout={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingVertical: theme.spacing.m,
        }}
      >
        <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.m}>
          {label}
        </Text>
        <Text color={theme.colors.text} fontSize={theme.fontSizes.m} fontWeight="semibold">
          {value}
        </Text>
      </View>
      {/* A view has one border width for all sides, so the bottom line is its own view. */}
      {last ? null : (
        <View
          layout={{ height: theme.borderWidths.separator }}
          style={{ background: theme.colors.border }}
        />
      )}
    </>
  );
}

function SummaryRow({ sensor, similarCount, activeSort, onPressSort }: Summary) {
  const typeStyle = getTypeStyle(sensor.type);

  return (
    <View>
      <View
        layout={{ margin: theme.spacing.sm, padding: theme.spacing.l }}
        style={{
          background: theme.colors.surface,
          boxShadow: [{ blurRadius: 8, color: theme.colors.cardShadow, offsetX: 0, offsetY: 4 }],
          cornerRadius: theme.radii.l,
        }}
      >
        <View
          layout={{
            alignItems: "flex-start",
            flexDirection: "row",
            gap: theme.spacing.m,
            marginBottom: theme.spacing.l,
          }}
        >
          <Text fontSize={theme.fontSizes.display}>{getLocationIcon(sensor.name)}</Text>
          <View layout={{ flex: 1, gap: theme.spacing.xs }}>
            <Text color={theme.colors.text} fontSize={theme.fontSizes.xl} fontWeight="bold">
              {sensor.name}
            </Text>
            <View
              layout={{
                alignSelf: "flex-start",
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xs,
              }}
              style={{ background: typeStyle.tint, cornerRadius: theme.radii.pill }}
            >
              <Text color={typeStyle.color} fontSize={theme.fontSizes.sm} fontWeight="bold">
                {`${typeStyle.icon} ${typeStyle.label}`}
              </Text>
            </View>
          </View>
        </View>

        <View layout={{ gap: theme.spacing.xs }}>
          <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.sm} fontWeight="bold">
            CURRENT READING
          </Text>
          {/* Text can't nest, so the smaller unit is a second Text on the same baseline. */}
          <View layout={{ alignItems: "baseline", flexDirection: "row" }}>
            <Text color={typeStyle.color} fontSize={theme.fontSizes.display} fontWeight="bold">
              {`${sensor.currentReading}`}
            </Text>
            <Text color={typeStyle.color} fontSize={theme.fontSizes.xl} fontWeight="bold">
              {sensor.unit}
            </Text>
          </View>
          <Text
            color={theme.colors.textMuted}
            fontSize={theme.fontSizes.m}
            fontWeight="semibold"
            layout={{ marginTop: theme.spacing.xs }}
          >
            {`${formatDeviation(sensor.deviationPercent)} deviation`}
          </Text>
        </View>
      </View>

      <View
        layout={{
          marginHorizontal: theme.spacing.sm,
          marginTop: theme.spacing.m,
          padding: theme.spacing.l,
        }}
        style={{ background: theme.colors.surface, cornerRadius: theme.radii.l }}
      >
        <Text color={theme.colors.text} fontSize={theme.fontSizes.l} fontWeight="bold">
          Sensor Details
        </Text>
        <DetailRow label="Sensor ID" value={sensor.sensorId} />
        <DetailRow label="Type" value={typeStyle.label} />
        <DetailRow label="Unit" value={sensor.unit} />
        <DetailRow label="Deviation" value={formatDeviation(sensor.deviationPercent)} last />
      </View>

      <View
        layout={{
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "space-between",
          marginHorizontal: theme.spacing.sm,
          marginTop: theme.spacing.l,
        }}
      >
        <Text color={theme.colors.text} fontSize={theme.fontSizes.l} fontWeight="bold">
          Similar Sensors
        </Text>
        <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.m} fontWeight="semibold">
          {`${similarCount}`}
        </Text>
      </View>

      <View
        layout={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: theme.spacing.m,
          marginHorizontal: theme.spacing.sm,
          marginTop: theme.spacing.sm,
        }}
      >
        <SortGroups activeSort={activeSort} onPress={onPressSort} />
      </View>
    </View>
  );
}

// Not tappable by design (ARB-10: "Does not navigate when a child item is
// pressed"), unlike the home screen's SensorRow.
function SimilarSensorRow({ sensor }: { sensor: Sensor }) {
  const typeStyle = getTypeStyle(sensor.type);

  return (
    <View layout={{ paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.sm }}>
      <View
        layout={{
          alignItems: "center",
          flexDirection: "row",
          gap: theme.spacing.sm,
          padding: theme.spacing.m,
        }}
        style={{ background: theme.colors.surface, cornerRadius: theme.radii.m }}
      >
        <Text fontSize={theme.fontSizes.xl}>{getLocationIcon(sensor.name)}</Text>
        <View layout={{ flex: 1, gap: theme.spacing.xs }}>
          <Text
            color={theme.colors.text}
            fontSize={theme.fontSizes.m}
            fontWeight="semibold"
            numberOfLines={1}
          >
            {sensor.name}
          </Text>
          <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.sm}>
            {sensor.sensorId}
          </Text>
        </View>
        <View layout={{ alignItems: "flex-end" }}>
          <Text color={typeStyle.color} fontSize={theme.fontSizes.m} fontWeight="bold">
            {`${sensor.currentReading}${sensor.unit}`}
          </Text>
          <Text
            color={theme.colors.textMuted}
            fontSize={theme.fontSizes.sm}
            layout={{ marginTop: theme.spacing.xs }}
          >
            {formatDeviation(sensor.deviationPercent)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const renderers: ListRenderers<Rows> = {
  summary: ({ item }) => <SummaryRow {...item.data} />,
  sensor: ({ item }) => <SimilarSensorRow sensor={item.data} />,
  empty: ({ item }) => (
    <Text
      color={theme.colors.textMuted}
      fontSize={theme.fontSizes.m}
      layout={{ padding: theme.spacing.l }}
      textAlign="center"
    >
      {item.data}
    </Text>
  ),
};

// The summary has no comparison, so it is rebound on every change: its sort
// press must always see the current sensors.
function createDetailRows() {
  return createListDataSource<Rows>({
    isContentEqualByType: {
      sensor: (before, after) => before.data === after.data,
      empty: (before, after) => before.data === after.data,
    },
  });
}

function SensorDetailScreen({ route }: SensorDetailScreenProps) {
  const { sensorId } = route.params;
  const navigation = useNavigation<RootStackNavigation>();
  const insets = useSafeAreaInsets();
  const { sensors } = useSensorFeedContext();
  const sensor = sensors.find((s) => s.id === sensorId);
  const others = useMemo(
    () => (sensor ? filterSimilarSensors(sensors, sensor) : []),
    [sensors, sensor],
  );
  // Same sort as the home screen, over the similar sensors only.
  const { activeSort, ordered: similarSensors, pressSort } = useSensorSort(others);
  const [rows] = useState(createDetailRows);

  useLayoutEffect(() => {
    if (!sensor) return;
    const summary: Summary = {
      sensor,
      similarCount: similarSensors.length,
      activeSort,
      onPressSort: pressSort,
    };
    const items: ListItem<Rows>[] = [{ type: "summary", key: "summary", data: summary }];
    for (const similar of similarSensors) {
      items.push({ type: "sensor", key: `${similar.id}`, data: similar });
    }
    if (similarSensors.length === 0) {
      const label = getTypeStyle(sensor.type).label.toLowerCase();
      items.push({ type: "empty", key: "empty", data: `No other ${label} sensors` });
    }
    rows.replaceData(items);
  });

  return (
    <View layout={{ flex: 1 }} style={{ background: theme.colors.background }}>
      <Header title="" onBack={() => navigation.goBack()} />
      {sensor ? (
        <List
          contentPadding={{
            bottom: insets.bottom + theme.spacing.l,
            left: insets.left,
            right: insets.right,
          }}
          dataSource={rows}
          estimatedItemSize={80}
          layout={{ flex: 1 }}
          renderers={renderers}
        />
      ) : (
        <View
          layout={{
            alignItems: "center",
            flex: 1,
            gap: theme.spacing.xs,
            justifyContent: "center",
            padding: theme.spacing.l,
          }}
        >
          <Text fontSize={theme.fontSizes.display} layout={{ marginBottom: theme.spacing.sm }}>
            🔍
          </Text>
          <Text color={theme.colors.text} fontSize={theme.fontSizes.xl} fontWeight="bold">
            Sensor not found
          </Text>
          <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.m} textAlign="center">
            {`No sensor with ID ${sensorId} exists in the current dataset.`}
          </Text>
        </View>
      )}
    </View>
  );
}

export default SensorDetailScreen;
