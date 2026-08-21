import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import Constants from "expo-constants";
import { Platform } from "react-native";

import type { AppRouter } from "@/server/router";

export const trpc = createTRPCReact<AppRouter>();

/**
 * Resolve the API origin. On web we stay same-origin so the container's
 * cookies are sent; on native we need an absolute URL, which comes from
 * EXPO_PUBLIC_API_URL or falls back to the Metro host during development.
 */
export function getBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/$/, "");

  if (Platform.OS === "web") return "";

  // hostUri looks like "192.168.1.5:8081" when running through Expo Go / dev client.
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) return `http://${hostUri.split(":")[0]}:8081`;

  return "http://localhost:8081";
}

export function createTRPCClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${getBaseUrl()}/api/trpc`,
        // Forward cookies so the session survives across requests. On web this
        // matters for the container-injected auth cookie.
        fetch(url, options) {
          return fetch(url, { ...options, credentials: "include" });
        },
      }),
    ],
  });
}
