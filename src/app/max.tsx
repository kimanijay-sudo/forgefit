import { Stack } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";

/** Max — the coaching surface that reviews your recent training. */
export default function MaxScreen() {
  const { history, activeSession } = useFitForge();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "Max" }} />
      <View className="flex-1 gap-4 px-5 pt-4">
        <Text className="text-3xl font-bold text-foreground">Max</Text>
        <Text className="text-muted">
          {activeSession
            ? `You're mid-session on ${activeSession.name}. Keep the rest periods honest.`
            : history.length > 0
              ? `You've logged ${history.length} session${history.length === 1 ? "" : "s"}. Ready for the next one?`
              : "Log a workout and Max will start spotting patterns in your training."}
        </Text>
      </View>
    </SafeAreaView>
  );
}
