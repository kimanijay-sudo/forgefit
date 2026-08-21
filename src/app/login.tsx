import { useState } from "react";
import { Link, useRouter } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const canSubmit = email.trim().length > 0 && password.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center gap-4 px-6">
        <Text className="text-3xl font-bold text-foreground">Welcome back</Text>

        <TextInput
          className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground"
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          className="rounded-xl bg-accent px-4 py-3 active:opacity-80 disabled:opacity-50"
          disabled={!canSubmit}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text className="text-center font-semibold text-white">Sign in</Text>
        </Pressable>

        <Link href="/forgot-password" className="text-center text-accent">
          Forgot your password?
        </Link>
      </View>
    </SafeAreaView>
  );
}
