import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { useAuthStore } from "@/application/auth/useAuthStore";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import Toast from "react-native-toast-message";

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
      <Toast />
    </ThemeProvider>
  );
}
