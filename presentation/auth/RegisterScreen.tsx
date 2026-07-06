import { SupabaseAuthAdapter } from "@/infrastructure/auth/SupabaseAuthAdapter";
import { Ionicons } from "@expo/vector-icons";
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
import { RegisterUseCase } from "../../domain/auth/RegisterUseCase";
const registerUseCase = new RegisterUseCase(new SupabaseAuthAdapter());

export function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading, error } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    const { success } = await register(() =>
      registerUseCase.execute(email, password),
    );
    if (success) {
      Toast.show({
        type: "success",
        text1: "Cuenta creada",
        text2: "Bienvenido a Fichia 👋",
      });
      router.replace("/(app)/(tabs)");
    }
  };

  const handleBack = () => {
    router.back();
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
          <View style={styles.brand}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />

            <Text style={styles.title}>Fichia</Text>
            <Text style={styles.subtitle}>
              Introduce tu correo electrónico y contraseña para iniciar sesión.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Crear cuenta</Text>
              <Text style={styles.subtitleText}>
                ¿Ya tienes una cuenta?{" "}
                <Text onPress={handleBack} style={styles.link}>
                  Inicia sesión
                </Text>
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Correo electrónico</Text>

              <TextInput
                style={styles.input}
                placeholder="Introduce tu correo"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor={Colors.light.textSecondary}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Contraseña</Text>

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Introduce tu contraseña"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholderTextColor={Colors.light.textSecondary}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={Colors.light.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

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
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.four,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.light.backgroundSelected,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 16,
    textAlign: "center",
    color: Colors.light.backgroundSelected,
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
  button: {
    backgroundColor: "#14946d",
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
    textAlign: "center",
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

  subtitleText: {
    textAlign: "center",
    color: Colors.light.textSecondary,
    fontSize: 15,
    marginTop: Spacing.four,
  },
  brand: {
    alignItems: "center",
    marginBottom: 32,
  },
  background: {
    flex: 1,
  },

  logo: {
    width: 70,
    height: 70,
  },
  field: {
    marginBottom: Spacing.three,
  },

  label: {
    fontSize: 14,
    color: "grey",
    marginBottom: 8,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    borderRadius: 8,
    backgroundColor: Colors.light.backgroundElement,
    paddingHorizontal: Spacing.three,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: Spacing.three,
    fontSize: 16,
    color: Colors.light.text,
  },
});
