import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { useAuthStore } from "../../application/auth/useAuthStore";
import { Colors, Spacing } from "../../constants/theme";
import { LoginUseCase } from "../../domain/auth/LoginUseCase";

const loginUseCase = new LoginUseCase(new SupabaseAuthAdapter());

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading, error } = useAuthStore();
  const router = useRouter();

  const handleLogin = async () => {
    const { success } = await login(() =>
      loginUseCase.execute(email, password),
    );
    if (success) {
      Toast.show({ type: "success", text1: "Bienvenido 👋" });
      router.replace("/(app)/(tabs)");
    }
  };

  const routerRegister = () => {
    router.push("/(auth)/register");
  };

  useEffect(() => {
    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
    }
  }, [error]);

  return (
    <ImageBackground
      source={require("@/assets/images/auth-background.png")}
      style={{ flex: 1, justifyContent: "center" }}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Fichia</Text>
          <Text style={styles.subtitle}>Ficha tus horas de trabajo</Text>

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Bienvenido de nuevo</Text>
            <Text style={styles.headerDescription}>
              Inicia sesión para acceder a tus fichajes y continuar donde lo
              dejaste.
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
            ¿Aún no tienes una cuenta?{" "}
            <Text onPress={routerRegister} style={styles.link}>
              Regístrate
            </Text>
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Iniciar sesión</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: Spacing.one,
  },

  footerText: {
    textAlign: "center",
    color: Colors.light.textSecondary,
    fontSize: 15,
    marginBottom: Spacing.four,
  },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.four,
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
    padding: Spacing.three,
    borderRadius: 8,
    alignItems: "center",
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
  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginBottom: Spacing.three,
  },
});
