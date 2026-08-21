import { Platform } from "react-native";
import type { EdgeInsets, Metrics, Rect } from "react-native-safe-area-context";

/**
 * Bridge to the Manus preview container.
 *
 * When the app is rendered inside the container's iframe there is no real
 * device to read safe-area insets from, and cookies set on the parent origin
 * are not visible to the iframe. The container posts both to us instead.
 * Everything here is a no-op off web.
 */

type SafeAreaListener = (metrics: Metrics) => void;

type SafeAreaInsetsMessage = {
  type: "manus:safe-area-insets";
  insets: Partial<EdgeInsets>;
  frame?: Partial<Rect>;
};

type CookieMessage = {
  type: "manus:cookies";
  cookies: string[];
};

type ManusMessage = SafeAreaInsetsMessage | CookieMessage;

const listeners = new Set<SafeAreaListener>();

let initialized = false;
let lastMetrics: Metrics | null = null;

function isManusMessage(data: unknown): data is ManusMessage {
  return (
    typeof data === "object" &&
    data !== null &&
    typeof (data as { type?: unknown }).type === "string" &&
    (data as { type: string }).type.startsWith("manus:")
  );
}

function toMetrics(message: SafeAreaInsetsMessage): Metrics {
  const previous = lastMetrics;
  return {
    insets: {
      top: message.insets.top ?? previous?.insets.top ?? 0,
      right: message.insets.right ?? previous?.insets.right ?? 0,
      bottom: message.insets.bottom ?? previous?.insets.bottom ?? 0,
      left: message.insets.left ?? previous?.insets.left ?? 0,
    },
    frame: {
      x: message.frame?.x ?? previous?.frame.x ?? 0,
      y: message.frame?.y ?? previous?.frame.y ?? 0,
      width: message.frame?.width ?? previous?.frame.width ?? window.innerWidth,
      height: message.frame?.height ?? previous?.frame.height ?? window.innerHeight,
    },
  };
}

function applyCookies(cookies: string[]) {
  for (const cookie of cookies) {
    try {
      document.cookie = cookie;
    } catch {
      // A malformed cookie from the container should never break the app.
    }
  }
}

function handleMessage(event: MessageEvent) {
  if (!isManusMessage(event.data)) return;

  if (event.data.type === "manus:cookies") {
    applyCookies(event.data.cookies);
    return;
  }

  const metrics = toMetrics(event.data);
  lastMetrics = metrics;
  for (const listener of listeners) listener(metrics);
}

/**
 * Start listening for container messages. Safe to call more than once —
 * only the first call attaches a listener.
 */
export function initManusRuntime() {
  if (Platform.OS !== "web" || initialized) return;
  if (typeof window === "undefined") return;

  initialized = true;
  window.addEventListener("message", handleMessage);

  // Tell the container we are ready so it replays cookies and insets.
  window.parent?.postMessage({ type: "manus:ready" }, "*");
}

/**
 * Subscribe to safe-area updates pushed by the container.
 * Returns an unsubscribe function.
 */
export function subscribeSafeAreaInsets(listener: SafeAreaListener): () => void {
  if (Platform.OS !== "web") return () => {};

  listeners.add(listener);
  // Replay the most recent value so a late subscriber is not left at zero.
  if (lastMetrics) listener(lastMetrics);

  return () => {
    listeners.delete(listener);
  };
}
