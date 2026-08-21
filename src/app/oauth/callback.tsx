import { useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const { code, error } = useLocalSearchParams<{ code?: string; error?: string }>();

  useEffect(() => {
    if (error) return;
    // The provider redirected back with an authorization code. Once the
    // session is exchanged server-side, drop the user into the app and
    // leave no callback entry in the history stack.
    router.replace(code ? "/(tabs)" : "/login");
  }, [code, error, router]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center gap-3 px-6">
        {error ? (
          <>
            <Text className="text-lg font-semibold text-foreground">Sign-in failed</Text>
            <Text className="text-center text-muted">{error}</Text>
          </>
        ) : (
          <>
            <ActivityIndicator />
            <Text className="text-muted">Finishing sign-in…</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
