import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  sessionDurationMs,
  sessionSetCount,
  sessionVolume,
  useFitForge,
} from "@/lib/fitforge-store";
import { EXERCISES_BY_ID } from "@/lib/exercise-library";
import { formatDate, formatDuration, formatVolume, formatWeight } from "@/lib/units";
import { Button, Card, Muted } from "@/components/ui";

export default function WorkoutDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { history, unit, repeatSession, deleteSession, activeSession } = useFitForge();

  const session = history.find((item) => item.id === id);

  if (!session) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Stack.Screen options={{ headerShown: true, title: "Workout" }} />
        <View className="flex-1 items-center justify-center px-6">
          <Muted>This workout is no longer available.</Muted>
        </View>
      </SafeAreaView>
    );
  }

  const handleRepeat = () => {
    const start = () => {
      repeatSession(session);
      router.replace("/workout/active");
    };

    if (activeSession) {
      Alert.alert(
        "Replace current workout?",
        "You already have a workout in progress. Starting this one will discard it.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Replace", style: "destructive", onPress: start },
        ],
      );
      return;
    }
    start();
  };

  const handleDelete = () => {
    Alert.alert("Delete workout?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteSession(session.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: session.name }} />

      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-4">
        <Muted>{formatDate(session.startedAt)}</Muted>

        <View className="flex-row gap-3">
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {formatDuration(sessionDurationMs(session))}
            </Text>
            <Muted>duration</Muted>
          </Card>
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">{sessionSetCount(session)}</Text>
            <Muted>sets</Muted>
          </Card>
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {formatVolume(sessionVolume(session), unit)}
            </Text>
            <Muted>volume</Muted>
          </Card>
        </View>

        {session.exercises.map((exercise) => {
          const definition = exercise.definitionId
            ? EXERCISES_BY_ID.get(exercise.definitionId)
            : undefined;

          return (
            <Card key={exercise.id} className="gap-2">
              <Text className="font-semibold text-foreground">{exercise.name}</Text>
              {exercise.sets.map((set, index) => (
                <View key={set.id} className="flex-row justify-between">
                  <Muted>Set {index + 1}</Muted>
                  <Text className="text-foreground">
                    {definition?.bodyweight
                      ? `${set.reps} reps`
                      : `${formatWeight(set.weight, unit)} × ${set.reps}`}
                  </Text>
                </View>
              ))}
            </Card>
          );
        })}

        <View className="gap-3 pt-2">
          <Button title="Do it again" onPress={handleRepeat} />
          <Button title="Delete workout" variant="danger" onPress={handleDelete} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
