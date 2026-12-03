import { Text, View, useSafeAreaInsets } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import theme from "../theme";
import SensorFeedModeToggle from "./SensorFeedModeToggle";

const BAR_HEIGHT = 44;
// The native bar on iOS 26 leaves this much under its 44pt row; keeping it
// puts the content where the RN app has it.
const BAR_BOTTOM = 10;
// Both sides are the same width, so the title stays centred.
const SIDE_WIDTH = 96;

function BackButton({ onPress }: { onPress: () => void }) {
  const tap = useTap(onPress);
  return (
    <View gestureRecognizers={tap} layout={{ paddingRight: theme.spacing.l }}>
      <Text color={theme.colors.text} fontSize={theme.fontSizes.display} lineHeight={BAR_HEIGHT}>
        ‹
      </Text>
    </View>
  );
}

// NitroUI 0.3's native navigation bar takes a title and a tint only: no
// right-hand item and no background colour. So the screens hide it and draw
// this bar, which holds the LOCAL/LIVE toggle.
function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      layout={{
        alignItems: "center",
        flexDirection: "row",
        height: insets.top + BAR_HEIGHT + BAR_BOTTOM,
        paddingBottom: BAR_BOTTOM,
        paddingHorizontal: theme.spacing.m,
        paddingTop: insets.top,
      }}
      style={{ background: theme.colors.background }}
    >
      <View layout={{ width: SIDE_WIDTH }}>{onBack ? <BackButton onPress={onBack} /> : null}</View>
      <Text
        color={theme.colors.text}
        fontSize={theme.fontSizes.l}
        fontWeight="semibold"
        layout={{ flex: 1 }}
        numberOfLines={1}
        textAlign="center"
      >
        {title}
      </Text>
      <View layout={{ alignItems: "flex-end", width: SIDE_WIDTH }}>
        <SensorFeedModeToggle />
      </View>
    </View>
  );
}

export default Header;
