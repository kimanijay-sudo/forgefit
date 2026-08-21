import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";

export default function TodayScreen() {
  const { activeSession, startSession, finishSession } = useFitForge();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="flex-1 gap-4 px-5 pt-4">
        <Text className="text-3xl font-bold text-foreground">Today</Text>

        {activeSession ? (
          <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
            <Text className="text-lg font-semibold text-foreground">{activeSession.name}</Text>
            <Text className="text-muted">
              {activeSession.exercises.length} exercise
              {activeSession.exercises.length === 1 ? "" : "s"} logged
            </Text>
            <Pressable
              className="rounded-xl bg-accent px-4 py-3 active:opacity-80"
              onPress={finishSession}
            >
              <Text className="text-center font-semibold text-white">Finish session</Text>
            </Pressable>
          </View>
        ) : (
          <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
            <Text className="text-muted">No session in progress.</Text>
            <Pressable
              className="rounded-xl bg-accent px-4 py-3 active:opacity-80"
              onPress={() => startSession("Push day")}
            >
              <Text className="text-center font-semibold text-white">Start a workout</Text>
            </Pressable>
          </View>
        )}

        <Link href="/profile" className="text-accent">
          Open profile
        </Link>
      </View>
    </SafeAreaView>
  );
}
