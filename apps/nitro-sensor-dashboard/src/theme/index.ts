// Core palette — the 3-4 base colors everything else derives from.
const palette = {
  background: "#151544",
  surface: "#1f1f5c",
  accent: "#4a5cff",
  text: "#ffffff",
};

const colors = {
  background: palette.background,
  surface: palette.surface,
  accent: palette.accent,
  text: palette.text,

  // Semantic tokens derived from the base palette for translucent UI states.
  textMuted: "rgba(255, 255, 255, 0.45)",
  border: "rgba(255, 255, 255, 0.08)",
  cardBackground: "rgba(255, 255, 255, 0.05)",
  chipBackground: "rgba(255, 255, 255, 0.08)",
  chipPressed: "rgba(255, 255, 255, 0.18)",

  // Sensor-type accent colors — warm for temperature, cool for humidity,
  // so the two are distinguishable at a glance rather than by unit alone.
  temperature: "#ff9152",
  humidity: "#4fc3f7",
  // Low-alpha versions of the two above, for badge/tag backgrounds that
  // should read as "temperature"/"humidity" without competing with the
  // full-strength reading value.
  temperatureTint: "rgba(255, 145, 82, 0.15)",
  humidityTint: "rgba(79, 195, 247, 0.15)",

  // Feed connection status dot (SensorFeedModeToggle).
  statusConnected: "#4caf50",
  statusConnecting: "#ffc107",
  statusOffline: "#f44336",

  // Card drop-shadow color. Stays pure black regardless of theme, since a
  // shadow's job is to sit behind the surface color, not tint it — but it
  // still goes through the theme rather than being a literal in a style
  // block, same as every other color in this app.
  shadow: "#000000",
  // NitroUI's boxShadow takes one colour with its alpha, where React Native
  // takes shadowColor and shadowOpacity apart.
  cardShadow: "rgba(0, 0, 0, 0.35)",
};

const fontSizes = {
  sm: 12,
  m: 14,
  l: 16,
  xl: 20,
  display: 40, // hero numbers, e.g. the detail screen's current reading
};

// Base spacing unit is 16 — every other step is a multiple of it, so
// the scale stays proportional instead of a set of arbitrary numbers.
const BASE_SPACING = 16;

const spacing = {
  xs: BASE_SPACING / 4, // 4
  sm: BASE_SPACING / 2, // 8
  m: BASE_SPACING, // 16 — default gutter/padding
  l: BASE_SPACING * 1.5, // 24
  xl: BASE_SPACING * 2, // 32
};

const radii = {
  m: 12,
  l: 16,
  pill: 999, // fully rounded chips and badges
};

// hairline is React Native's StyleSheet.hairlineWidth on a 3x screen, for a
// view's border. A separator is a view of its own, and a view thinner than a
// point can land between pixels and not be drawn, so it gets a full point.
const borderWidths = { hairline: 1 / 3, separator: 1 };

const theme = { colors, fontSizes, spacing, radii, borderWidths };

export default theme;
