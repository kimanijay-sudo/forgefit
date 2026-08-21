import { useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";
import { Button, Muted } from "@/components/ui";

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const { signIn } = useFitForge();
  const { code, email, name, error } = useLocalSearchParams<{
    code?: string;
    email?: string;
    name?: string;
    error?: string;
  }>();

  useEffect(() => {
    if (error) return;

    if (code) {
      // With a real backend this is where the code would be exchanged for a
      // session. Until then, trust the profile the provider handed back.
      signIn({
        name: name ?? email?.split("@")[0] ?? "Athlete",
        email: email ?? "",
      });
      router.replace("/");
      return;
    }

    router.replace("/login");
  }, [code, email, name, error, router, signIn]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center gap-3 px-6">
        {error ? (
          <>
            <Text className="text-lg font-semibold text-foreground">Sign-in failed</Text>
            <Muted className="text-center">{error}</Muted>
            <Button
              title="Back to sign in"
              variant="secondary"
              onPress={() => router.replace("/login")}
            />
          </>
        ) : (
          <>
            <ActivityIndicator />
            <Muted>Finishing sign-in…</Muted>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
