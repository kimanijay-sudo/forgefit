import { useMemo, useState } from "react";
import { Stack, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EXERCISE_LIBRARY, MUSCLE_GROUPS, type MuscleGroup } from "@/lib/exercise-library";
import { useFitForge } from "@/lib/fitforge-store";
import { Card, Muted } from "@/components/ui";

export default function AddExerciseScreen() {
  const router = useRouter();
  const { addExercise } = useFitForge();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroup | null>(null);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((exercise) => {
      if (group && exercise.group !== group) return false;
      if (!needle) return true;
      return exercise.name.toLowerCase().includes(needle);
    });
  }, [query, group]);

  const pick = (definitionId: string | null, name: string) => {
    addExercise(definitionId, name);
    router.back();
  };

  const trimmed = query.trim();
  const exactMatch = results.some(
    (exercise) => exercise.name.toLowerCase() === trimmed.toLowerCase(),
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "Add exercise" }} />

      <View className="gap-3 px-5 pt-4">
        <TextInput
          className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
          placeholder="Search exercises"
          placeholderTextColor="#9a9aa6"
          autoCorrect={false}
          value={query}
          onChangeText={setQuery}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
          <View className="flex-row gap-2 px-1">
            <Chip label="All" active={group === null} onPress={() => setGroup(null)} />
            {MUSCLE_GROUPS.map((item) => (
              <Chip
                key={item}
                label={item}
                active={group === item}
                onPress={() => setGroup(group === item ? null : item)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView contentContainerClassName="gap-2 px-5 pb-10 pt-3">
        {trimmed.length > 0 && !exactMatch ? (
          <Pressable className="active:opacity-70" onPress={() => pick(null, trimmed)}>
            <Card className="border-dashed">
              <Text className="font-semibold text-accent">Add &ldquo;{trimmed}&rdquo;</Text>
              <Muted>Custom exercise, not in the catalog</Muted>
            </Card>
          </Pressable>
        ) : null}

        {results.map((exercise) => (
          <Pressable
            key={exercise.id}
            className="active:opacity-70"
            onPress={() => pick(exercise.id, exercise.name)}
          >
            <Card>
              <Text className="font-semibold text-foreground">{exercise.name}</Text>
              <Muted className="capitalize">
                {exercise.group}
                {exercise.bodyweight ? " · bodyweight" : ""}
              </Muted>
            </Card>
          </Pressable>
        ))}

        {results.length === 0 && trimmed.length === 0 ? (
          <Muted className="pt-4 text-center">No exercises in this group.</Muted>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className={`rounded-full border px-4 py-2 active:opacity-70 ${
        active ? "border-accent bg-accent/10" : "border-border bg-surface"
      }`}
      onPress={onPress}
    >
      <Text className={`text-sm capitalize ${active ? "font-semibold text-accent" : "text-muted"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
