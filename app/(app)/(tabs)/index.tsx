import { useAuthStore } from "@/application/auth/useAuthStore";
import { Colors, Spacing } from "@/constants/theme";
import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const adapter = new SupabaseAuthAdapter();

export default function Dashboard() {
  const { logout } = useAuthStore();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => logout(() => adapter.logout())}
      >
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.light.background,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text,
    marginBottom: Spacing.five,
  },
  button: {
    backgroundColor: "#e53e3e",
    padding: Spacing.three,
    borderRadius: 8,
    paddingHorizontal: Spacing.four,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
