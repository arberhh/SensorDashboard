import { Text, View } from "nitro-ui-renderer";

import { useSensorFeedContext } from "../context/SensorFeedContext";
import { useTap } from "../hooks/useTap";
import theme from "../theme";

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
    <View
      gestureRecognizers={tap}
      layout={{
        alignItems: "center",
        flexDirection: "row",
        gap: theme.spacing.sm - theme.spacing.xs,
        paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
        paddingVertical: theme.spacing.xs + 2,
      }}
      style={{ background: theme.colors.chipBackground, cornerRadius: theme.radii.pill }}
    >
      <View
        layout={{ height: theme.spacing.sm, width: theme.spacing.sm }}
        style={{ background: STATUS_COLORS[status], cornerRadius: theme.radii.pill }}
      />
      <Text color={theme.colors.text} fontSize={theme.fontSizes.sm} fontWeight="bold">
        {mode === "local" ? "LOCAL" : "LIVE"}
      </Text>
    </View>
  );
}

export default SensorFeedModeToggle;
