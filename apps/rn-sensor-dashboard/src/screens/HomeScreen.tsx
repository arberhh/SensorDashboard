import React from "react";

import { View, StyleSheet } from "react-native";
import { FlashList } from "@shopify/flash-list";

import { SafeAreaView } from "react-native-safe-area-context";
import { theme, TYPE_FILTERS, useSensorList } from "sensor-react";
import type { Sensor, TypeFilter } from "sensor-core";
import { renderSensorRow } from "@/components/SensorRow";
import { Chip, ChipGroup, SortGroups } from "@/components/SortChips";

const HomeScreen: React.FC = () => {
  const { sensors, typeFilter, toggleTypeFilter, activeSort, pressSort } = useSensorList();

  // Deferred so switching the type filter doesn't fight an in-flight
  // scroll/momentum animation for frame budget — requestIdleCallback runs
  // the actual list-swap once the JS thread is idle. This is scoped to
  // the filter specifically, a discrete user action where a brief delay
  // is invisible; the live-reading feed (useSensorFeed) is deliberately NOT
  // deferred the same way, since delaying that would make "current
  // reading" go stale while someone's actively watching it.
  function pressTypeFilter(filter: TypeFilter): void {
    requestIdleCallback(() => toggleTypeFilter(filter));
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <View style={styles.sortBar}>
        <ChipGroup label="TYPE">
          {TYPE_FILTERS.map(({ filter, label }) => (
            <Chip
              key={filter}
              testID={`type-filter-${filter}`}
              label={label}
              active={typeFilter === filter}
              onPress={() => pressTypeFilter(filter)}
            />
          ))}
        </ChipGroup>
        <SortGroups activeSort={activeSort} onPress={pressSort} />
      </View>
      <FlashList
        testID="sensor-list"
        keyExtractor={(sensor: Sensor) => `${sensor.id}`}
        data={sensors}
        renderItem={renderSensorRow}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  sortBar: {
    backgroundColor: theme.colors.cardBackground,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.m,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.m,
    marginHorizontal: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.sm + theme.spacing.xs,
  },
});

export default HomeScreen;
