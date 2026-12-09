import { Text, View } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import { createStyles, text } from "../styles";
import theme from "../theme";
import { useSensorFeedContext } from "sensor-react";

const STATUS_COLORS = {
  connected: theme.colors.statusConnected,
  connecting: theme.colors.statusConnecting,
  error: theme.colors.statusOffline,
};

// Header-right pill: current mode + connection status dot. Tapping switches
// between the local simulation and the backend feed.
function SensorFeedModeToggle() {
  const { mode, status, toggleMode } = useSensorFeedContext();
  const tap = useTap(toggleMode);

  return (
    <View {...styles.pill} gestureRecognizers={tap}>
      <View
        layout={styles.dot.layout}
        style={{ background: STATUS_COLORS[status], cornerRadius: theme.radii.pill }}
      />
      <Text {...text.pill}>{mode === "local" ? "LOCAL" : "LIVE"}</Text>
    </View>
  );
}

const styles = createStyles({
  dot: {
    layout: { height: theme.spacing.sm, width: theme.spacing.sm },
  },
  pill: {
    layout: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm - theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
      paddingVertical: theme.spacing.xs + 2,
    },
    style: { background: theme.colors.chipBackground, cornerRadius: theme.radii.pill },
  },
});

export default SensorFeedModeToggle;
