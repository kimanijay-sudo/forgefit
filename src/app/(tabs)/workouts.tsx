import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";

export default function WorkoutsScreen() {
  const { history } = useFitForge();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="flex-1 px-5 pt-4">
        <Text className="mb-4 text-3xl font-bold text-foreground">Workouts</Text>
        <FlatList
          data={history}
          keyExtractor={(session) => session.id}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={
            <Text className="text-muted">Finished workouts will show up here.</Text>
          }
          renderItem={({ item }) => (
            <View className="rounded-2xl border border-border bg-surface p-4">
              <Text className="font-semibold text-foreground">{item.name}</Text>
              <Text className="text-muted">
                {new Date(item.startedAt).toLocaleDateString()} ·{" "}
                {item.exercises.length} exercises
              </Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
