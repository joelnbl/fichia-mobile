import { useAuthStore } from "@/application/auth/useAuthStore";
import { Redirect, Stack } from "expo-router";

export default function AuthLayout() {
  const { user } = useAuthStore();

  if (user) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    />
  );
}
