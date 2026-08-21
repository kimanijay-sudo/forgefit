import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { formatClock } from "@/lib/units";
import { Card } from "@/components/ui";

const PRESETS = [60, 90, 120, 180];

/**
 * Counts down the rest between sets. Remounted (via `key`) each time a set is
 * completed, which restarts the clock at the currently selected preset.
 */
export function RestTimer({ initialSeconds = 90 }: { initialSeconds?: number }) {
  const [target, setTarget] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;

    intervalRef.current = setInterval(() => {
      setRemaining((seconds) => {
        if (seconds <= 1) {
          setRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const reset = (seconds: number) => {
    setTarget(seconds);
    setRemaining(seconds);
    setRunning(false);
  };

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-foreground">{formatClock(remaining)}</Text>
        <View className="flex-row gap-2">
          <Pressable
            className="rounded-full border border-border p-2 active:opacity-70"
            onPress={() => setRunning((value) => !value)}
            accessibilityLabel={running ? "Pause rest timer" : "Start rest timer"}
          >
            <Ionicons name={running ? "pause" : "play"} size={16} color="#9a9aa6" />
          </Pressable>
          <Pressable
            className="rounded-full border border-border p-2 active:opacity-70"
            onPress={() => reset(target)}
            accessibilityLabel="Reset rest timer"
          >
            <Ionicons name="refresh" size={16} color="#9a9aa6" />
          </Pressable>
        </View>
      </View>

      <View className="flex-row gap-2">
        {PRESETS.map((seconds) => (
          <Pressable
            key={seconds}
            className={`flex-1 rounded-lg border py-2 active:opacity-70 ${
              target === seconds ? "border-accent bg-accent/10" : "border-border"
            }`}
            onPress={() => reset(seconds)}
          >
            <Text
              className={`text-center text-sm ${
                target === seconds ? "font-semibold text-accent" : "text-muted"
              }`}
            >
              {formatClock(seconds)}
            </Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}
