import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Slot } from "expo-router";
import * as ExpoSplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import "react-native-reanimated";

import { useAuthStore } from "@/application/auth/useAuthStore";
import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { useColorScheme } from "@/presentation/hooks/use-color-scheme";
import { SplashScreen } from "@/presentation/splash/SplashScreen";
import Toast from "react-native-toast-message";

ExpoSplashScreen.preventAutoHideAsync();

const adapter = new SupabaseAuthAdapter();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isInitialized, init } = useAuthStore();

  const [animationFinished, setAnimationFinished] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      await init(() => adapter.getSession());

      await ExpoSplashScreen.hideAsync();
    }

    void bootstrap();
  }, [init]);

  if (!isInitialized || !animationFinished) {
    return <SplashScreen onAnimationEnd={() => setAnimationFinished(true)} />;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Slot />
      <StatusBar style="auto" />
      <Toast />
    </ThemeProvider>
  );
}
