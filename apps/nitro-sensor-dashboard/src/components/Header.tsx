import { Text, View, useSafeAreaInsets } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import { createStyles, text } from "../styles";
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
    <View {...styles.back} gestureRecognizers={tap}>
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
        ...styles.bar.layout,
        height: insets.top + BAR_HEIGHT + BAR_BOTTOM,
        paddingTop: insets.top,
      }}
      style={styles.bar.style}
    >
      <View {...styles.left}>{onBack ? <BackButton onPress={onBack} /> : null}</View>
      <Text {...text.barTitle} {...styles.title} numberOfLines={1} textAlign="center">
        {title}
      </Text>
      <View {...styles.right}>
        <SensorFeedModeToggle />
      </View>
    </View>
  );
}

const styles = createStyles({
  back: {
    layout: { paddingRight: theme.spacing.l },
  },
  bar: {
    layout: {
      alignItems: "center",
      flexDirection: "row",
      paddingBottom: BAR_BOTTOM,
      paddingHorizontal: theme.spacing.m,
    },
    style: { background: theme.colors.background },
  },
  left: {
    layout: { width: SIDE_WIDTH },
  },
  right: {
    layout: { alignItems: "flex-end", width: SIDE_WIDTH },
  },
  title: {
    layout: { flex: 1 },
  },
});

export default Header;
