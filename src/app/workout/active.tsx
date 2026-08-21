import { useMemo, useState } from "react";
import { Stack, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  sessionSetCount,
  sessionVolume,
  useFitForge,
  type Exercise,
  type ExerciseSet,
} from "@/lib/fitforge-store";
import { EXERCISES_BY_ID } from "@/lib/exercise-library";
import { formatDuration, formatVolume, fromKg, toKg } from "@/lib/units";
import { Button, Card, Muted, SectionTitle } from "@/components/ui";
import { RestTimer } from "@/components/rest-timer";

export default function ActiveWorkoutScreen() {
  const router = useRouter();
  const {
    unit,
    activeSession,
    addSet,
    updateSet,
    removeSet,
    removeExercise,
    finishSession,
    discardSession,
  } = useFitForge();
  const [restKey, setRestKey] = useState(0);

  const volume = useMemo(
    () => (activeSession ? sessionVolume(activeSession) : 0),
    [activeSession],
  );

  // Finishing or discarding clears the session, so this screen can render once
  // with nothing to show before the navigation lands.
  if (!activeSession) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Stack.Screen options={{ headerShown: true, title: "Workout" }} />
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Muted>No workout in progress.</Muted>
          <Button title="Back to Today" variant="secondary" onPress={() => router.replace("/")} />
        </View>
      </SafeAreaView>
    );
  }

  const confirmDiscard = () => {
    Alert.alert("Discard workout?", "Everything logged in this session will be lost.", [
      { text: "Keep going", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: () => {
          discardSession();
          router.replace("/");
        },
      },
    ]);
  };

  const handleFinish = () => {
    if (sessionSetCount(activeSession) === 0) {
      Alert.alert(
        "Nothing logged yet",
        "Complete at least one set before finishing, or discard the workout.",
      );
      return;
    }
    finishSession();
    router.replace("/");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: activeSession.name,
          headerBackTitle: "Today",
        }}
      />

      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-4">
        <View className="flex-row gap-3">
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {formatDuration(Date.now() - activeSession.startedAt)}
            </Text>
            <Muted>elapsed</Muted>
          </Card>
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {sessionSetCount(activeSession)}
            </Text>
            <Muted>sets done</Muted>
          </Card>
          <Card className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {formatVolume(volume, unit)}
            </Text>
            <Muted>volume</Muted>
          </Card>
        </View>

        <RestTimer key={restKey} />

        {activeSession.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            unit={unit}
            onAddSet={() => {
              const last = exercise.sets[exercise.sets.length - 1];
              addSet(exercise.id, last ? { reps: last.reps, weight: last.weight } : undefined);
            }}
            onToggle={(set) => {
              updateSet(exercise.id, set.id, { completed: !set.completed });
              // Completing a set is what starts the rest clock.
              if (!set.completed) setRestKey((key) => key + 1);
            }}
            onChange={(set, patch) => updateSet(exercise.id, set.id, patch)}
            onRemoveSet={(set) => removeSet(exercise.id, set.id)}
            onRemove={() => removeExercise(exercise.id)}
          />
        ))}

        <Button
          title="Add exercise"
          variant="secondary"
          onPress={() => router.push("/workout/add-exercise")}
        />

        <View className="gap-3 pt-2">
          <Button title="Finish workout" onPress={handleFinish} />
          <Button title="Discard" variant="danger" onPress={confirmDiscard} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ExerciseCard({
  exercise,
  unit,
  onAddSet,
  onToggle,
  onChange,
  onRemoveSet,
  onRemove,
}: {
  exercise: Exercise;
  unit: "kg" | "lb";
  onAddSet: () => void;
  onToggle: (set: ExerciseSet) => void;
  onChange: (set: ExerciseSet, patch: Partial<ExerciseSet>) => void;
  onRemoveSet: (set: ExerciseSet) => void;
  onRemove: () => void;
}) {
  const definition = exercise.definitionId
    ? EXERCISES_BY_ID.get(exercise.definitionId)
    : undefined;
  const bodyweight = definition?.bodyweight ?? false;

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-base font-semibold text-foreground">{exercise.name}</Text>
          {definition ? <Muted className="capitalize">{definition.group}</Muted> : null}
        </View>
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          className="active:opacity-60"
          accessibilityLabel={`Remove ${exercise.name}`}
        >
          <Ionicons name="trash-outline" size={18} color="#9a9aa6" />
        </Pressable>
      </View>

      <View className="flex-row gap-2">
        <SectionTitle>{bodyweight ? "reps" : `weight (${unit}) × reps`}</SectionTitle>
      </View>

      {exercise.sets.map((set, index) => (
        <View key={set.id} className="flex-row items-center gap-2">
          <Text className="w-6 text-muted">{index + 1}</Text>

          {bodyweight ? null : (
            <TextInput
              className="w-20 rounded-lg border border-border bg-background px-3 py-2 text-center text-foreground"
              keyboardType="decimal-pad"
              defaultValue={set.weight ? String(Math.round(fromKg(set.weight, unit) * 10) / 10) : ""}
              placeholder="0"
              placeholderTextColor="#9a9aa6"
              onEndEditing={(event) => {
                const parsed = Number.parseFloat(event.nativeEvent.text);
                onChange(set, { weight: Number.isFinite(parsed) ? toKg(parsed, unit) : 0 });
              }}
            />
          )}

          <TextInput
            className="w-16 rounded-lg border border-border bg-background px-3 py-2 text-center text-foreground"
            keyboardType="number-pad"
            defaultValue={String(set.reps)}
            placeholder="0"
            placeholderTextColor="#9a9aa6"
            onEndEditing={(event) => {
              const parsed = Number.parseInt(event.nativeEvent.text, 10);
              onChange(set, { reps: Number.isFinite(parsed) ? parsed : 0 });
            }}
          />

          <Pressable
            className={`h-9 flex-1 items-center justify-center rounded-lg border ${
              set.completed ? "border-accent bg-accent" : "border-border bg-background"
            } active:opacity-70`}
            onPress={() => onToggle(set)}
            accessibilityLabel={set.completed ? "Mark set incomplete" : "Mark set complete"}
          >
            <Ionicons
              name={set.completed ? "checkmark" : "ellipse-outline"}
              size={18}
              color={set.completed ? "#ffffff" : "#9a9aa6"}
            />
          </Pressable>

          <Pressable
            onPress={() => onRemoveSet(set)}
            hitSlop={8}
            className="active:opacity-60"
            accessibilityLabel="Remove set"
          >
            <Ionicons name="close" size={18} color="#9a9aa6" />
          </Pressable>
        </View>
      ))}

      <Pressable
        className="rounded-lg border border-dashed border-border py-2 active:opacity-70"
        onPress={onAddSet}
      >
        <Text className="text-center font-medium text-accent">+ Add set</Text>
      </Pressable>
    </Card>
  );
}
