import { useMemo } from "react";
import { Stack, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useFitForge } from "@/lib/fitforge-store";
import { buildInsights, type Insight } from "@/lib/insights";
import { Button, Card, Muted, SectionTitle } from "@/components/ui";

const TONE = {
  good: { icon: "checkmark-circle" as const, color: "#22c55e" },
  warn: { icon: "alert-circle" as const, color: "#f59e0b" },
  info: { icon: "information-circle" as const, color: "#9a9aa6" },
};

/** Max — reads the training log back to you. */
export default function MaxScreen() {
  const router = useRouter();
  const { history, activeSession } = useFitForge();

  const insights = useMemo(() => buildInsights(history), [history]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "Max" }} />

      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-4">
        <View className="gap-1">
          <Text className="text-3xl font-bold text-foreground">Max</Text>
          <Muted>
            {activeSession
              ? `You're mid-session on ${activeSession.name}.`
              : `Reading ${history.length} logged workout${history.length === 1 ? "" : "s"}.`}
          </Muted>
        </View>

        <SectionTitle>What stands out</SectionTitle>

        {insights.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}

        {history.length === 0 ? (
          <Button title="Start your first workout" onPress={() => router.replace("/")} />
        ) : null}

        <Muted className="pt-2 text-center text-xs">
          These notes are computed from your own log on this device — no data leaves the app.
        </Muted>
      </ScrollView>
    </SafeAreaView>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const tone = TONE[insight.tone];

  return (
    <Card className="flex-row gap-3">
      <Ionicons name={tone.icon} size={20} color={tone.color} />
      <View className="flex-1 gap-1">
        <Text className="font-semibold text-foreground">{insight.title}</Text>
        <Muted>{insight.body}</Muted>
      </View>
    </Card>
  );
}
