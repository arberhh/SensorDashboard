import type { TextProps, ViewProps } from "nitro-ui-renderer";

import theme from "./theme";

type ViewStyle = Pick<ViewProps, "layout" | "style">;

// NitroUI has no StyleSheet. This checks a file's styles the way
// StyleSheet.create does; an entry is spread onto its view: <View {...styles.card}>.
export function createStyles<T extends Record<string, ViewStyle>>(styles: T): T {
  return styles;
}

// Text takes its typography as props, not as a style, so these are spread
// onto it: <Text {...text.label}>. A colour that depends on data goes after.
export const text = {
  label: { color: theme.colors.textMuted, fontSize: theme.fontSizes.sm, fontWeight: "bold" },
  caption: { color: theme.colors.textMuted, fontSize: theme.fontSizes.sm },
  body: { color: theme.colors.textMuted, fontSize: theme.fontSizes.m },
  bodyStrong: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSizes.m,
    fontWeight: "semibold",
  },
  value: { color: theme.colors.text, fontSize: theme.fontSizes.m, fontWeight: "semibold" },
  valueStrong: { color: theme.colors.text, fontSize: theme.fontSizes.m, fontWeight: "bold" },
  title: { color: theme.colors.text, fontSize: theme.fontSizes.l, fontWeight: "bold" },
  heading: { color: theme.colors.text, fontSize: theme.fontSizes.xl, fontWeight: "bold" },
  pill: { color: theme.colors.text, fontSize: theme.fontSizes.sm, fontWeight: "bold" },
  barTitle: { color: theme.colors.text, fontSize: theme.fontSizes.l, fontWeight: "semibold" },
  icon: { fontSize: theme.fontSizes.xl },
  iconLarge: { fontSize: theme.fontSizes.display },
} satisfies Record<string, Pick<TextProps, "color" | "fontSize" | "fontWeight">>;
