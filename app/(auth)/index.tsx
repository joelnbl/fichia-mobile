import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Spacing } from "../../constants/theme";

export default function Root() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require("@/assets/images/auth-background.png")}
      style={{ flex: 1, justifyContent: "center" }}
      resizeMode="cover"
    >
      <View style={styles.container}>
        <View>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
          />
          <Text style={styles.title}>Fichia</Text>
        </View>
        <View>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.buttonText}>Crear cuenta</Text>
          </TouchableOpacity>
          <Text
            onPress={() => router.push("/(auth)/login")}
            style={styles.link}
          >
            Inicia sesión
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: Spacing.six,
  },
  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginTop: Spacing.three,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: Spacing.one,
    color: "#02163d",
  },
  button: {
    backgroundColor: "#eff2f6",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: 32,
    alignItems: "center",
  },
  buttonText: {
    color: "#405168",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "white",
    textAlign: "center",
    marginBottom: Spacing.three,
    marginTop: Spacing.three,
    fontWeight: "600",
  },
});
