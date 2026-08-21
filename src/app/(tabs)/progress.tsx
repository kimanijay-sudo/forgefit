import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  computePersonalRecords,
  computeStreak,
  sessionSetCount,
  sessionVolume,
  sessionsThisWeek,
  useFitForge,
} from "@/lib/fitforge-store";
import { formatVolume, formatWeight } from "@/lib/units";
import { Card, EmptyState, Muted, ScreenTitle, SectionTitle, Stat } from "@/components/ui";

const DAY_MS = 86400000;

export default function ProgressScreen() {
  const { hydrated, history, unit } = useFitForge();

  const records = useMemo(() => computePersonalRecords(history), [history]);

  // Volume per day for the trailing 7 days, oldest first.
  const week = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const startMs = start.getTime();

    return Array.from({ length: 7 }, (_, offset) => {
      const dayStart = startMs - (6 - offset) * DAY_MS;
      const volume = history
        .filter(
          (session) => session.startedAt >= dayStart && session.startedAt < dayStart + DAY_MS,
        )
        .reduce((total, session) => total + sessionVolume(session), 0);
      return {
        label: new Date(dayStart).toLocaleDateString(undefined, { weekday: "narrow" }),
        volume,
      };
    });
  }, [history]);

  const peak = Math.max(...week.map((day) => day.volume), 1);
  const totalVolume = history.reduce((total, session) => total + sessionVolume(session), 0);
  const totalSets = history.reduce((total, session) => total + sessionSetCount(session), 0);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
        <ScreenTitle>Progress</ScreenTitle>

        <View className="flex-row gap-3">
          <Stat value={String(computeStreak(history))} label="day streak" />
          <Stat value={String(sessionsThisWeek(history))} label="this week" />
        </View>
        <View className="flex-row gap-3">
          <Stat value={formatVolume(totalVolume, unit)} label="total volume" />
          <Stat value={String(totalSets)} label="total sets" />
        </View>

        <View className="gap-3">
          <SectionTitle>Last 7 days</SectionTitle>
          <Card>
            <View className="h-32 flex-row items-end justify-between gap-2">
              {week.map((day, index) => (
                <View key={index} className="flex-1 items-center gap-2">
                  <View
                    className={`w-full rounded-t-md ${day.volume > 0 ? "bg-accent" : "bg-border"}`}
                    style={{ height: Math.max(4, (day.volume / peak) * 100) }}
                  />
                  <Text className="text-xs text-muted">{day.label}</Text>
                </View>
              ))}
            </View>
          </Card>
        </View>

        <View className="gap-3">
          <SectionTitle>Personal records</SectionTitle>
          {records.length === 0 ? (
            hydrated ? (
              <EmptyState
                title="No records yet"
                body="Log a few weighted sets and your heaviest lift per exercise shows up here."
              />
            ) : null
          ) : (
            records.slice(0, 10).map((record) => (
              <Card key={record.definitionId} className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-semibold text-foreground">{record.name}</Text>
                  <Muted>{record.reps} reps</Muted>
                </View>
                <Text className="text-lg font-bold text-accent">
                  {formatWeight(record.weight, unit)}
                </Text>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
