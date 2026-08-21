import { useState } from "react";
import { Link, useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFitForge } from "@/lib/fitforge-store";
import { Button, Muted } from "@/components/ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useFitForge();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError(null);
    signIn({
      name: name.trim() || email.trim().split("@")[0],
      email: email.trim().toLowerCase(),
    });
    router.replace("/");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 justify-center gap-4 px-6">
          <View className="gap-1">
            <Text className="text-3xl font-bold text-foreground">ForgeFit</Text>
            <Muted>Track the work. Watch it add up.</Muted>
          </View>

          <TextInput
            className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
            placeholder="Name"
            placeholderTextColor="#9a9aa6"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
            placeholder="Email"
            placeholderTextColor="#9a9aa6"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
            placeholder="Password"
            placeholderTextColor="#9a9aa6"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />

          {error ? <Text className="text-red-500">{error}</Text> : null}

          <Button title="Sign in" onPress={submit} />

          <Link href="/forgot-password" className="text-center text-accent">
            Forgot your password?
          </Link>

          <Muted className="text-center text-xs">
            Sign-in is stored on this device only — there is no account server yet.
          </Muted>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
