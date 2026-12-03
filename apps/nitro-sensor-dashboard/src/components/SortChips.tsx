import type { ReactNode } from "react";
import { Text, View } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
import { createStyles, text } from "../styles";
import theme from "../theme";
import type { ActiveSort, SortDirection, SortField } from "sensor-core";

type ChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

export function Chip({ label, active, onPress }: ChipProps) {
  const tap = useTap(onPress);

  return (
    <View {...(active ? styles.chipActive : styles.chip)} gestureRecognizers={tap}>
      <Text {...text.value}>{label}</Text>
    </View>
  );
}

export function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View {...styles.group}>
      <Text {...text.label}>{label}</Text>
      <View {...styles.chipRow}>{children}</View>
    </View>
  );
}

const SORT_FIELDS: { field: SortField; label: string }[] = [
  { field: "trend", label: "TREND" },
  { field: "name", label: "NAME" },
];
const SORT_DIRECTIONS: { direction: SortDirection; label: string }[] = [
  { direction: "asc", label: "Asc ↑" },
  { direction: "desc", label: "Desc ↓" },
];

type SortGroupsProps = {
  activeSort: ActiveSort;
  onPress: (field: SortField, direction: SortDirection) => void;
};

// The TREND and NAME groups, the same on the home and the detail screen.
export function SortGroups({ activeSort, onPress }: SortGroupsProps) {
  return (
    <>
      {SORT_FIELDS.map(({ field, label }) => (
        <ChipGroup key={field} label={label}>
          {SORT_DIRECTIONS.map(({ direction, label: chipLabel }) => (
            <Chip
              key={direction}
              label={chipLabel}
              active={activeSort?.field === field && activeSort.direction === direction}
              onPress={() => onPress(field, direction)}
            />
          ))}
        </ChipGroup>
      ))}
    </>
  );
}

const chipLayout = {
  paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
  paddingVertical: theme.spacing.xs + 2,
};

const styles = createStyles({
  chip: {
    layout: chipLayout,
    style: { background: theme.colors.chipBackground, cornerRadius: theme.radii.pill },
  },
  chipActive: {
    layout: chipLayout,
    style: { background: theme.colors.accent, cornerRadius: theme.radii.pill },
  },
  chipRow: {
    layout: { flexDirection: "row", gap: theme.spacing.sm },
  },
  group: {
    layout: { gap: theme.spacing.xs + 2 },
  },
});
