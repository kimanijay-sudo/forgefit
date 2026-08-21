import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";

export default function ProgressScreen() {
  const { history } = useFitForge();

  const totalSets = history.reduce(
    (total, session) =>
      total + session.exercises.reduce((count, exercise) => count + exercise.sets.length, 0),
    0,
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="flex-1 gap-4 px-5 pt-4">
        <Text className="text-3xl font-bold text-foreground">Progress</Text>
        <View className="flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-border bg-surface p-4">
            <Text className="text-2xl font-bold text-foreground">{history.length}</Text>
            <Text className="text-muted">Sessions</Text>
          </View>
          <View className="flex-1 rounded-2xl border border-border bg-surface p-4">
            <Text className="text-2xl font-bold text-foreground">{totalSets}</Text>
            <Text className="text-muted">Sets logged</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
