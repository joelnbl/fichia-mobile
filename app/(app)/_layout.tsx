import { useAuthStore } from "@/application/auth/useAuthStore";
import { Redirect, Slot } from "expo-router";

export default function AppLayout() {
  const { user } = useAuthStore();
  if (!user) return <Redirect href="/(auth)" />;
  return <Slot />;
}
