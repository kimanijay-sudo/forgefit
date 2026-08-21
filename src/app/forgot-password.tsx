import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center gap-4 px-6">
        <Text className="text-3xl font-bold text-foreground">Reset password</Text>

        {sent ? (
          <Text className="text-muted">
            If an account exists for {email}, a reset link is on its way.
          </Text>
        ) : (
          <>
            <Text className="text-muted">
              Enter the email on your account and we&apos;ll send a reset link.
            </Text>
            <TextInput
              className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Pressable
              className="rounded-xl bg-accent px-4 py-3 active:opacity-80 disabled:opacity-50"
              disabled={email.trim().length === 0}
              onPress={() => setSent(true)}
            >
              <Text className="text-center font-semibold text-white">Send reset link</Text>
            </Pressable>
          </>
        )}

        <Pressable onPress={() => router.back()}>
          <Text className="text-center text-accent">Back to sign in</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
