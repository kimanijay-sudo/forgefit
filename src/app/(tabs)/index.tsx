import { Link, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  computeStreak,
  sessionSetCount,
  sessionVolume,
  sessionsThisWeek,
  useFitForge,
} from "@/lib/fitforge-store";
import { WORKOUT_TEMPLATES } from "@/lib/exercise-library";
import { formatDuration, formatVolume } from "@/lib/units";
import { Button, Card, Muted, ScreenTitle, SectionTitle, Stat } from "@/components/ui";

export default function TodayScreen() {
  const router = useRouter();
  const { hydrated, user, unit, activeSession, history, startFromTemplate, startSession } =
    useFitForge();

  if (!hydrated) {
    return <SafeAreaView className="flex-1 bg-background" />;
  }

  const streak = computeStreak(history);
  const thisWeek = sessionsThisWeek(history);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
        <View className="flex-row items-start justify-between">
          <View>
            <ScreenTitle>Today</ScreenTitle>
            <Muted>{user ? `Welcome back, ${user.name}` : "Let's get to work"}</Muted>
          </View>
          <Pressable
            className="rounded-full border border-border bg-surface p-2 active:opacity-70"
            onPress={() => router.push("/profile")}
            accessibilityLabel="Open profile"
          >
            <Ionicons name="person" size={20} color="#9a9aa6" />
          </Pressable>
        </View>

        <View className="flex-row gap-3">
          <Stat value={String(streak)} label={streak === 1 ? "day streak" : "day streak"} />
          <Stat value={String(thisWeek)} label="this week" />
          <Stat value={String(history.length)} label="total" />
        </View>

        {activeSession ? (
          <Card className="gap-3">
            <View className="flex-row items-center justify-between">
              <SectionTitle>In progress</SectionTitle>
              <Muted>{formatDuration(Date.now() - activeSession.startedAt)}</Muted>
            </View>
            <Text className="text-xl font-semibold text-foreground">{activeSession.name}</Text>
            <Muted>
              {sessionSetCount(activeSession)} sets ·{" "}
              {formatVolume(sessionVolume(activeSession), unit)} lifted
            </Muted>
            <Button title="Resume workout" onPress={() => router.push("/workout/active")} />
          </Card>
        ) : (
          <View className="gap-3">
            <SectionTitle>Start a workout</SectionTitle>
            {WORKOUT_TEMPLATES.map((template) => (
              <Pressable
                key={template.id}
                className="active:opacity-70"
                onPress={() => {
                  startFromTemplate(template);
                  router.push("/workout/active");
                }}
              >
                <Card className="flex-row items-center justify-between">
                  <View className="flex-1 pr-3">
                    <Text className="font-semibold text-foreground">{template.name}</Text>
                    <Muted>{template.exerciseIds.length} exercises</Muted>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#9a9aa6" />
                </Card>
              </Pressable>
            ))}
            <Button
              title="Empty workout"
              variant="secondary"
              onPress={() => {
                startSession("Workout");
                router.push("/workout/active");
              }}
            />
          </View>
        )}

        <Link href="/max" className="text-center text-accent">
          Ask Max for a read on your training
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}
