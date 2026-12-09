import { useLayoutEffect, useMemo, useState } from "react";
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
import { useSensorFeedContext, useSensorSort } from "sensor-react";
import { createStyles } from "../styles";
import theme from "../theme";
import { filterSensorsByType, type Sensor, type TypeFilter } from "sensor-core";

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
  const { sensors } = useSensorFeedContext();
  const insets = useSafeAreaInsets();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const { activeSort, ordered, pressSort } = useSensorSort(sensors);
  const [rows] = useState(createSensorRows);

  // Pressing the active filter toggles it back off (to "all"); pressing
  // "all" while already on "all" is still a no-op.
  function pressTypeFilter(filter: TypeFilter): void {
    setTypeFilter((current) => (current === filter ? "all" : filter));
  }

  const filteredSensors = useMemo(
    () => filterSensorsByType(ordered, typeFilter),
    [ordered, typeFilter],
  );

  // The list reads from a data source, not from props: one replaceData per
  // change lets the native list apply a single change set.
  useLayoutEffect(() => {
    rows.replaceData(
      filteredSensors.map((sensor) => ({ type: "sensor", key: `${sensor.id}`, data: sensor })),
    );
  }, [rows, filteredSensors]);

  return (
    <View {...styles.container}>
      <Header title="Sensor Dashboard" />
      <View {...styles.sortBar}>
        <ChipGroup label="TYPE">
          <Chip label="All" active={typeFilter === "all"} onPress={() => pressTypeFilter("all")} />
          <Chip
            label="Temperature"
            active={typeFilter === "temperature"}
            onPress={() => pressTypeFilter("temperature")}
          />
          <Chip
            label="Humidity"
            active={typeFilter === "humidity"}
            onPress={() => pressTypeFilter("humidity")}
          />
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
