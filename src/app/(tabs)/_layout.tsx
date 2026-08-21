import { Redirect, Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "@/lib/theme-provider";
import { useFitForge } from "@/lib/fitforge-store";

export default function TabsLayout() {
  const { theme } = useTheme();
  const { hydrated, user } = useFitForge();
  const isDark = theme === "dark";

  // Wait for persisted state before deciding — redirecting during hydration
  // would bounce a signed-in user to the login screen on every cold start.
  if (!hydrated) return null;
  if (!user) return <Redirect href="/login" />;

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
      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarIcon: ({ color, size }) => <Ionicons name="flame" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: "Workouts",
          tabBarIcon: ({ color, size }) => <Ionicons name="barbell" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="trending-up" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
