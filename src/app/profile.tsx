import { Stack, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useFitForge, type Unit } from "@/lib/fitforge-store";
import { useTheme, type ThemePreference } from "@/lib/theme-provider";
import { Button, Card, Muted, SectionTitle } from "@/components/ui";

const THEMES: ThemePreference[] = ["light", "dark", "system"];
const UNITS: Unit[] = ["kg", "lb"];

export default function ProfileScreen() {
  const router = useRouter();
  const { preference, setPreference } = useTheme();
  const { user, unit, setUnit, history, signOut } = useFitForge();

  const handleSignOut = () => {
    Alert.alert("Sign out?", "Your workout history stays on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => {
          signOut();
          router.replace("/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "Profile" }} />

      <ScrollView contentContainerClassName="gap-5 px-5 pb-10 pt-4">
        <Card className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-accent">
            <Text className="text-lg font-bold text-white">
              {(user?.name ?? "?").charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-foreground">{user?.name ?? "Not signed in"}</Text>
            <Muted>{user?.email ?? "Sign in to name your profile"}</Muted>
          </View>
        </Card>

        <View className="gap-2">
          <SectionTitle>Units</SectionTitle>
          <View className="flex-row gap-2">
            {UNITS.map((item) => (
              <Pressable
                key={item}
                className={`flex-1 rounded-xl border py-3 active:opacity-70 ${
                  unit === item ? "border-accent bg-accent/10" : "border-border bg-surface"
                }`}
                onPress={() => setUnit(item)}
              >
                <Text
                  className={`text-center font-semibold ${
                    unit === item ? "text-accent" : "text-muted"
                  }`}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
          <Muted className="text-xs">
            Weights are stored in kilograms and converted for display, so switching units never
            changes your logged numbers.
          </Muted>
        </View>

        <View className="gap-2">
          <SectionTitle>Appearance</SectionTitle>
          <View className="overflow-hidden rounded-2xl border border-border bg-surface">
            {THEMES.map((option, index) => (
              <Pressable
                key={option}
                className={`flex-row items-center justify-between px-4 py-3 active:opacity-70 ${
                  index > 0 ? "border-t border-border" : ""
                }`}
                onPress={() => setPreference(option)}
              >
                <Text className="capitalize text-foreground">{option}</Text>
                {preference === option ? (
                  <Ionicons name="checkmark" size={18} color="#f0522b" />
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View className="gap-2">
          <SectionTitle>Data</SectionTitle>
          <Card>
            <Text className="text-foreground">
              {history.length} workout{history.length === 1 ? "" : "s"} saved on this device
            </Text>
            <Muted>History is stored locally and is not synced anywhere.</Muted>
          </Card>
        </View>

        {user ? (
          <Button title="Sign out" variant="danger" onPress={handleSignOut} />
        ) : (
          <Button title="Sign in" onPress={() => router.push("/login")} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
