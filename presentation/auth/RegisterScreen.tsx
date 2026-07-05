import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuthStore } from "../../application/auth/useAuthStore";
import { Colors, Spacing } from "../../constants/theme";
import { RegisterUseCase } from "../../domain/auth/RegisterUseCase.ts";

const registerUseCase = new RegisterUseCase(new SupabaseAuthAdapter());

export function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { register, isLoading, error } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    await register(() => registerUseCase.execute(email, password));
    const { user, error: registerError } = useAuthStore.getState();
    console.log(user);
    if (user) {
      router.replace("/(app)/(tabs)");
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("@/assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Fichia</Text>
      <Text style={styles.subtitle}>Ficha tus horas de trabajo</Text>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Crear cuenta</Text>
        <Text style={styles.headerDescription}>
          Crea una cuenta para empezar a fichar tus horas de trabajo.
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholderTextColor={Colors.light.textSecondary}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor={Colors.light.textSecondary}
      />

      <Text style={styles.footerText}>
        ¿Ya tienes una cuenta?{" "}
        <Text onPress={handleBack} style={styles.link}>
          Inicia sesión
        </Text>
      </Text>

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegister}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Crear cuenta</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.four,
    backgroundColor: Colors.light.background,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: Spacing.one,
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: Spacing.five,
    color: Colors.light.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    borderRadius: 8,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    fontSize: 16,
    color: Colors.light.text,
    backgroundColor: Colors.light.backgroundElement,
  },
  error: {
    color: "#e53e3e",
    marginBottom: Spacing.three,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: Spacing.one,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "#6366f1",
    textDecorationLine: "underline",
    textAlign: "center",
    marginBottom: Spacing.three,
  },
  header: {
    marginBottom: Spacing.five,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.light.text,
  },

  headerDescription: {
    marginTop: 6,
    fontSize: 15,
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.four,
  },

  footerText: {
    textAlign: "center",
    color: Colors.light.textSecondary,
    fontSize: 15,
    marginBottom: Spacing.four,
  },
  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginBottom: Spacing.three,
  },
});
