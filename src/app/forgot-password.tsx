import { useState } from "react";
import { useRouter } from "expo-router";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Muted } from "@/components/ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setSent(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center gap-4 px-6">
        <Text className="text-3xl font-bold text-foreground">Reset password</Text>

        {sent ? (
          <Muted>
            If an account exists for {email.trim()}, a reset link is on its way. Check your
            inbox and spam folder.
          </Muted>
        ) : (
          <>
            <Muted>Enter the email on your account and we&apos;ll send a reset link.</Muted>
            <TextInput
              className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
              placeholder="Email"
              placeholderTextColor="#9a9aa6"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onSubmitEditing={submit}
            />
            {error ? <Text className="text-red-500">{error}</Text> : null}
            <Button title="Send reset link" onPress={submit} />
          </>
        )}

        <Button title="Back to sign in" variant="secondary" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
