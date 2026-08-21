import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Appearance, useColorScheme as useSystemColorScheme } from "react-native";
import { colorScheme as nativewindColorScheme } from "nativewind";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

type ThemeContextValue = {
  /** What the user picked. "system" follows the OS. */
  preference: ThemePreference;
  /** What is actually rendered right now. */
  theme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  initialPreference = "system",
}: {
  children: ReactNode;
  initialPreference?: ThemePreference;
}) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);

  const theme: ResolvedTheme =
    preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference;

  // Keep NativeWind's `dark:` variant in sync with the resolved theme.
  useEffect(() => {
    nativewindColorScheme.set(preference === "system" ? "system" : preference);
  }, [preference]);

  // Mirror the preference onto the native appearance so system UI matches.
  useEffect(() => {
    // RN models "follow the OS" as "unspecified" rather than null.
    Appearance.setColorScheme(preference === "system" ? "unspecified" : preference);
  }, [preference]);

  const toggleTheme = useCallback(() => {
    setPreference((current) => {
      const resolved =
        current === "system" ? (systemScheme === "dark" ? "dark" : "light") : current;
      return resolved === "dark" ? "light" : "dark";
    });
  }, [systemScheme]);

  const value = useMemo(
    () => ({ preference, theme, setPreference, toggleTheme }),
    [preference, theme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside a <ThemeProvider>");
  }
  return context;
}
