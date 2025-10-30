import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { withLayoutContext } from "expo-router";
import { CustomTabBar } from "@/components/CustomTabBar";

const BottomTabNavigator = createBottomTabNavigator();

const Tabs = withLayoutContext(BottomTabNavigator.Navigator);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: "#F8F9FE",
        },
        tabBarStyle: {
          elevation: 0,
          shadowOpacity: 0,
          borderTopWidth: 0,
          backgroundColor: "transparent",
          position: "absolute",
        },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Ana Sayfa",
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: "Randevular",
        }}
      />
      <Tabs.Screen
        name="clinics"
        options={{
          title: "Klinikler",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
        }}
      />
    </Tabs>
  );
}
