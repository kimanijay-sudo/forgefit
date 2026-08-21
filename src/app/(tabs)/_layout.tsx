import { Tabs } from "expo-router";
import { useTheme } from "@/lib/theme-provider";

export default function TabsLayout() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#ff6a3d" : "#f0522b",
        tabBarInactiveTintColor: isDark ? "#9a9aa6" : "#6b6b76",
        tabBarStyle: {
          backgroundColor: isDark ? "#16161c" : "#ffffff",
          borderTopColor: isDark ? "#26262f" : "#e4e4e9",
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Today" }} />
      <Tabs.Screen name="workouts" options={{ title: "Workouts" }} />
      <Tabs.Screen name="progress" options={{ title: "Progress" }} />
    </Tabs>
  );
}
