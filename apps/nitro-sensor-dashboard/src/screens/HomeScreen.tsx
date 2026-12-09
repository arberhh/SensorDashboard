import { useLayoutEffect, useState } from "react";
import {
  createListDataSource,
  List,
  useSafeAreaInsets,
  View,
  type ListRenderers,
} from "nitro-ui-renderer";

import Header from "../components/Header";
import SensorRow from "../components/SensorRow";
import { Chip, ChipGroup, SortGroups } from "../components/SortChips";
import { TYPE_FILTERS, useSensorList } from "sensor-react";
import { createStyles } from "../styles";
import theme from "../theme";
import type { Sensor } from "sensor-core";

type Rows = { sensor: Sensor };

const renderers: ListRenderers<Rows> = {
  sensor: ({ item }) => <SensorRow sensor={item.data} />,
};

// A tick makes a new object for every sensor; a sort or a filter keeps the
// same objects. So comparing by identity rebinds rows on a tick only.
function createSensorRows() {
  return createListDataSource<Rows>({
    isContentEqualByType: { sensor: (before, after) => before.data === after.data },
  });
}

function HomeScreen() {
  const { sensors, typeFilter, toggleTypeFilter, activeSort, pressSort } = useSensorList();
  const insets = useSafeAreaInsets();
  const [rows] = useState(createSensorRows);

  // The list reads from a data source, not from props: one replaceData per
  // change lets the native list apply a single change set.
  useLayoutEffect(() => {
    rows.replaceData(
      sensors.map((sensor) => ({ type: "sensor", key: `${sensor.id}`, data: sensor })),
    );
  }, [rows, sensors]);

  return (
    <View {...styles.container}>
      <Header title="Sensor Dashboard" />
      <View {...styles.sortBar}>
        <ChipGroup label="TYPE">
          {TYPE_FILTERS.map(({ filter, label }) => (
            <Chip
              key={filter}
              label={label}
              active={typeFilter === filter}
              onPress={() => toggleTypeFilter(filter)}
            />
          ))}
        </ChipGroup>
        <SortGroups activeSort={activeSort} onPress={pressSort} />
      </View>
      <List
        contentPadding={{ bottom: insets.bottom, left: insets.left, right: insets.right }}
        dataSource={rows}
        estimatedItemSize={140}
        layout={styles.list.layout}
        renderers={renderers}
      />
    </View>
  );
}

const styles = createStyles({
  container: {
    layout: { flex: 1 },
    style: { background: theme.colors.background },
  },
  list: {
    layout: { flex: 1 },
  },
  sortBar: {
    layout: {
      borderWidth: theme.borderWidths.hairline,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.m,
      marginHorizontal: theme.spacing.sm,
      marginTop: theme.spacing.sm,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.sm + theme.spacing.xs,
    },
    style: {
      background: theme.colors.cardBackground,
      borderColor: theme.colors.border,
      cornerRadius: theme.radii.m,
    },
  },
});

export default HomeScreen;
