import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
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
import { LoginUseCase } from "../../domain/auth/LoginUseCase";

const loginUseCase = new LoginUseCase(new SupabaseAuthAdapter());

export function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { login, isLoading, error } = useAuthStore();

  useEffect(() => {
    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
    }
  }, [error]);

  const handleLogin = async () => {
    const { success } = await login(() =>
      loginUseCase.execute(email, password),
    );

    if (success) {
      Toast.show({
        type: "success",
        text1: "Bienvenido 👋",
      });

      router.replace("/(app)/(tabs)");
    }
  };

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={28} color="#0F172A" />
        </TouchableOpacity>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
        >
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
            contentFit="contain"
          />

          <Text style={styles.title}>Iniciar sesión</Text>

          <Text style={styles.label}>Correo electrónico</Text>

          <TextInput
            style={styles.input}
            placeholder="tu@email.com"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Contraseña</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="••••••••"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={10}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotContainer} activeOpacity={0.7}>
            <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            ¿No tienes una cuenta?{" "}
            <Text
              style={styles.register}
              onPress={() => router.push("/(auth)/register")}
            >
              Regístrate
            </Text>
          </Text>

          <TouchableOpacity
            style={styles.button}
            disabled={isLoading}
            onPress={handleLogin}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Iniciar sesión</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },

  flex: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 420 : undefined,
  },

  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "web" ? 40 : Platform.OS === "ios" ? 70 : 40,
    paddingBottom: 40,
  },

  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 30,
    left: 24,
    zIndex: 100,
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 50,
    height: 50,
    alignSelf: "center",
    marginBottom: 36,
  },

  title: {
    fontSize: 38,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 32,
  },

  label: {
    fontSize: 15,
    fontWeight: "500",
    color: "#475569",
    marginBottom: 10,
  },

  input: {
    height: 58,
    backgroundColor: "#F1F5F9",
    borderRadius: 18,
    paddingHorizontal: 18,
    fontSize: 17,
    color: "#0F172A",
    marginBottom: 22,
  },

  passwordContainer: {
    height: 58,
    backgroundColor: "#F1F5F9",
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
  },

  passwordInput: {
    flex: 1,
    fontSize: 17,
    color: "#0F172A",
  },

  forgotContainer: {
    alignSelf: "flex-end",
    marginTop: 12,
    marginBottom: 30,
  },

  forgot: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
    cursor: Platform.OS === "web" ? "pointer" : "auto",
  },

  footer: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 15,
    marginBottom: 30,
  },

  register: {
    color: "#2563EB",
    fontWeight: "700",
    cursor: Platform.OS === "web" ? "pointer" : "auto",
  },

  button: {
    height: 58,
    borderRadius: 29,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
  },
});
