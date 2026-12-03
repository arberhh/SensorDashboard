import { useNavigation } from "nitro-ui-navigation";
import { Text, View } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import type { RootStackNavigation } from "../navigation/routes";
import theme from "../theme";
import type { Sensor } from "sensor-core";
import { formatDeviation, getLocationIcon } from "../utils/sensorDisplay";

function SensorRow({ sensor }: { sensor: Sensor }) {
  const navigation = useNavigation<RootStackNavigation>();
  const tap = useTap(() => navigation.push("SensorDetail", { sensorId: sensor.id }));
  const readingColor =
    sensor.type === "temperature" ? theme.colors.temperature : theme.colors.humidity;
  const readingIcon = sensor.type === "temperature" ? "🌡️" : "💧";

  return (
    // A list cell is sized from its content, so the gap between cards is
    // padding on the cell, not a margin on the card.
    <View layout={{ padding: theme.spacing.sm }}>
      <View
        gestureRecognizers={tap}
        layout={{ paddingHorizontal: theme.spacing.l, paddingVertical: theme.spacing.l }}
        style={{
          background: theme.colors.surface,
          boxShadow: [{ blurRadius: 8, color: theme.colors.cardShadow, offsetX: 0, offsetY: 4 }],
          cornerRadius: theme.radii.l,
        }}
      >
        <View
          layout={{
            alignItems: "center",
            flexDirection: "row",
            gap: theme.spacing.sm,
            marginBottom: theme.spacing.m,
          }}
        >
          <Text fontSize={theme.fontSizes.xl}>{getLocationIcon(sensor.name)}</Text>
          <Text
            color={theme.colors.text}
            fontSize={theme.fontSizes.l}
            fontWeight="bold"
            layout={{ flex: 1 }}
            numberOfLines={1}
          >
            {sensor.name}
          </Text>
        </View>
        <View layout={{ flexDirection: "row", gap: theme.spacing.xl }}>
          <View layout={{ gap: theme.spacing.xs }}>
            <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.sm} fontWeight="bold">
              {`${readingIcon} READING`}
            </Text>
            <Text color={readingColor} fontSize={theme.fontSizes.m} fontWeight="bold">
              {`${sensor.currentReading}${sensor.unit}`}
            </Text>
          </View>
          <View layout={{ gap: theme.spacing.xs }}>
            <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.sm} fontWeight="bold">
              DEVIATION
            </Text>
            <Text color={theme.colors.text} fontSize={theme.fontSizes.m} fontWeight="bold">
              {formatDeviation(sensor.deviationPercent)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default SensorRow;
