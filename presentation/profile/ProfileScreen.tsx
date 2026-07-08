import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthStore } from "@/application/auth/useAuthStore";
import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";

// Misma convención que LoginScreen.tsx: instancia a nivel de módulo.
const authAdapter = new SupabaseAuthAdapter();

function getInitial(email: string) {
  return email.trim().charAt(0).toUpperCase() || "?";
}

export function ProfileScreen() {
  const { user, isLoading, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "¿Seguro que quieres salir de tu cuenta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: () => void logout(() => authAdapter.logout()),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.title}>Perfil</Text>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user ? getInitial(user.email) : "?"}
            </Text>
          </View>

          <Text style={styles.email}>{user?.email ?? "—"}</Text>

          <View style={styles.badgeRow}>
            <Ionicons
              name={user?.emailVerified ? "checkmark-circle" : "alert-circle"}
              size={16}
              color={user?.emailVerified ? "#16A34A" : "#D97706"}
            />
            <Text
              style={[
                styles.badgeText,
                { color: user?.emailVerified ? "#16A34A" : "#D97706" },
              ]}
            >
              {user?.emailVerified
                ? "Correo verificado"
                : "Correo sin verificar"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <ActivityIndicator color="#DC2626" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={20} color="#DC2626" />
              <Text style={styles.logoutText}>Cerrar sesión</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF" },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#F1F5F9",
    borderRadius: 24,
    paddingVertical: 32,
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: {
    color: "#FFF",
    fontSize: 28,
    fontWeight: "700",
  },
  email: {
    fontSize: 17,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "500",
    marginLeft: 6,
  },
  logoutButton: {
    flexDirection: "row",
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 8,
  },
});
