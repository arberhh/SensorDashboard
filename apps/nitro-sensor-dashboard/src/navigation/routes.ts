import type { StackNavigationProp } from "nitro-ui-navigation";

export type RootStackParamList = {
  Home: undefined;
  SensorDetail: { sensorId: number };
};

export type RootStackNavigation = StackNavigationProp<RootStackParamList>;
