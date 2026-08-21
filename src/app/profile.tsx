import { Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, type ThemePreference } from "@/lib/theme-provider";

const OPTIONS: ThemePreference[] = ["light", "dark", "system"];

export default function ProfileScreen() {
  const router = useRouter();
  const { preference, setPreference } = useTheme();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "Profile" }} />
      <View className="flex-1 gap-4 px-5 pt-4">
        <Text className="text-xl font-semibold text-foreground">Appearance</Text>
        <View className="overflow-hidden rounded-2xl border border-border bg-surface">
          {OPTIONS.map((option, index) => (
            <Pressable
              key={option}
              className={`flex-row justify-between px-4 py-3 active:opacity-70 ${
                index > 0 ? "border-t border-border" : ""
              }`}
              onPress={() => setPreference(option)}
            >
              <Text className="capitalize text-foreground">{option}</Text>
              {preference === option ? <Text className="text-accent">Selected</Text> : null}
            </Pressable>
          ))}
        </View>

        <Pressable
          className="rounded-xl border border-border px-4 py-3 active:opacity-70"
          onPress={() => router.replace("/login")}
        >
          <Text className="text-center font-semibold text-foreground">Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
