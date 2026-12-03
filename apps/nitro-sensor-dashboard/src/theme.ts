import { theme as shared } from "sensor-react";

// The shared tokens, plus what only NitroUI needs.
const theme = {
  ...shared,
  colors: {
    ...shared.colors,
    // NitroUI's boxShadow takes one colour with its alpha, where React Native
    // takes shadowColor and shadowOpacity apart.
    cardShadow: "rgba(0, 0, 0, 0.35)",
  },
  // hairline is React Native's StyleSheet.hairlineWidth on a 3x screen, for a
  // view's border. A separator is a view of its own, and a view thinner than a
  // point can land between pixels and not be drawn, so it gets a full point.
  borderWidths: { hairline: 1 / 3, separator: 1 },
};

export default theme;
