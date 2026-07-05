import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { useEffect } from "react";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuthStore } from "@/application/auth/useAuthStore";
import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";

const adapter = new SupabaseAuthAdapter();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isInitialized, init } = useAuthStore();

  useEffect(() => {
    init(() => adapter.getSession());
  }, []);

  if (!isInitialized) return null;

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Slot />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
