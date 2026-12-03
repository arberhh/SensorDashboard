import type { ReactNode } from "react";
import { Text, View } from "nitro-ui-renderer";

import { useTap } from "../hooks/useTap";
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
    <View
      gestureRecognizers={tap}
      layout={{
        paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
        paddingVertical: theme.spacing.xs + 2,
      }}
      style={{
        background: active ? theme.colors.accent : theme.colors.chipBackground,
        cornerRadius: theme.radii.pill,
      }}
    >
      <Text color={theme.colors.text} fontSize={theme.fontSizes.m} fontWeight="semibold">
        {label}
      </Text>
    </View>
  );
}

export function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View layout={{ gap: theme.spacing.xs + 2 }}>
      <Text color={theme.colors.textMuted} fontSize={theme.fontSizes.sm} fontWeight="bold">
        {label}
      </Text>
      <View layout={{ flexDirection: "row", gap: theme.spacing.sm }}>{children}</View>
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
