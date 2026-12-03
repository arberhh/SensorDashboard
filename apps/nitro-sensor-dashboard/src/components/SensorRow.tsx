import { useNavigation } from "nitro-ui-navigation";
import { Text, View } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import type { RootStackNavigation } from "../navigation/routes";
import { createStyles, text } from "../styles";
import theme from "../theme";
import type { Sensor } from "sensor-core";
import { formatDeviation, getLocationIcon } from "sensor-react";

function SensorRow({ sensor }: { sensor: Sensor }) {
  const navigation = useNavigation<RootStackNavigation>();
  const tap = useTap(() => navigation.push("SensorDetail", { sensorId: sensor.id }));
  const readingColor =
    sensor.type === "temperature" ? theme.colors.temperature : theme.colors.humidity;
  const readingIcon = sensor.type === "temperature" ? "🌡️" : "💧";

  return (
    <View {...styles.cell}>
      <View {...styles.card} gestureRecognizers={tap}>
        <View {...styles.headerRow}>
          <Text {...text.icon}>{getLocationIcon(sensor.name)}</Text>
          <Text {...text.title} {...styles.name} numberOfLines={1}>
            {sensor.name}
          </Text>
        </View>
        <View {...styles.statsRow}>
          <View {...styles.stat}>
            <Text {...text.label}>{`${readingIcon} READING`}</Text>
            <Text {...text.valueStrong} color={readingColor}>
              {`${sensor.currentReading}${sensor.unit}`}
            </Text>
          </View>
          <View {...styles.stat}>
            <Text {...text.label}>DEVIATION</Text>
            <Text {...text.valueStrong}>{formatDeviation(sensor.deviationPercent)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  card: {
    layout: { paddingHorizontal: theme.spacing.l, paddingVertical: theme.spacing.l },
    style: {
      background: theme.colors.surface,
      boxShadow: [{ blurRadius: 8, color: theme.colors.cardShadow, offsetX: 0, offsetY: 4 }],
      cornerRadius: theme.radii.l,
    },
  },
  // A list cell is sized from its content, so the gap between cards is
  // padding on the cell, not a margin on the card.
  cell: {
    layout: { padding: theme.spacing.sm },
  },
  headerRow: {
    layout: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.m,
    },
  },
  name: {
    layout: { flex: 1 },
  },
  stat: {
    layout: { gap: theme.spacing.xs },
  },
  statsRow: {
    layout: { flexDirection: "row", gap: theme.spacing.xl },
  },
});

export default SensorRow;
