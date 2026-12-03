import { createStackNavigator, NavigationContainer } from "nitro-ui-navigation";

import { SensorFeedProvider } from "sensor-react";
import { openFeedSocket } from "../feedSocket";
import HomeScreen from "../screens/HomeScreen";
import SensorDetailScreen from "../screens/SensorDetailScreen";
import type { RootStackParamList } from "./routes";

const Stack = createStackNavigator<RootStackParamList>();

function RootStack() {
  return (
    <SensorFeedProvider openSocket={openFeedSocket}>
      <NavigationContainer>
        {/* The screens draw their own bar: see components/Header.tsx. */}
        <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="SensorDetail" component={SensorDetailScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SensorFeedProvider>
  );
}

export default RootStack;
