import { useRouter } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  sessionDurationMs,
  sessionSetCount,
  sessionVolume,
  useFitForge,
} from "@/lib/fitforge-store";
import { formatDate, formatDuration, formatVolume } from "@/lib/units";
import { Card, EmptyState, Muted, ScreenTitle } from "@/components/ui";

export default function WorkoutsScreen() {
  const router = useRouter();
  const { hydrated, history, unit } = useFitForge();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="flex-1 px-5 pt-4">
        <ScreenTitle>Workouts</ScreenTitle>
        <Muted className="mb-4">
          {history.length} finished session{history.length === 1 ? "" : "s"}
        </Muted>

        <FlatList
          data={history}
          keyExtractor={(session) => session.id}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-3 pb-8"
          ListEmptyComponent={
            hydrated ? (
              <EmptyState
                title="No workouts yet"
                body="Start one from the Today tab and it will show up here once you finish it."
              />
            ) : null
          }
          renderItem={({ item }) => (
            <Pressable
              className="active:opacity-70"
              onPress={() => router.push(`/workout/${item.id}`)}
            >
              <Card className="flex-row items-center">
                <View className="flex-1 gap-1 pr-3">
                  <Text className="font-semibold text-foreground">{item.name}</Text>
                  <Muted>
                    {formatDate(item.startedAt)} · {formatDuration(sessionDurationMs(item))}
                  </Muted>
                  <Muted>
                    {item.exercises.length} exercises · {sessionSetCount(item)} sets ·{" "}
                    {formatVolume(sessionVolume(item), unit)}
                  </Muted>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9a9aa6" />
              </Card>
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
