import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";

type Props = {
  onAnimationEnd: () => void;
};

export function SplashScreen({ onAnimationEnd }: Props) {
  const scale = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withSequence(
      withSpring(1.08, {
        damping: 12,
        stiffness: 180,
      }),
      withSpring(1),
    );

    const timeout = setTimeout(() => {
      onAnimationEnd();
    }, 1600);

    return () => clearTimeout(timeout);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(400)}
      style={styles.container}
    >
      <Animated.View style={logoStyle}>
        <Image
          source={require("@/assets/images/logo.png")}
          style={styles.logo}
          contentFit="contain"
        />
      </Animated.View>

      <Animated.Text
        entering={FadeIn.delay(350).duration(500)}
        style={styles.title}
      >
        Fichia
      </Animated.Text>

      <Animated.Text
        entering={FadeIn.delay(700).duration(500)}
        style={styles.subtitle}
      >
        Ficha tus horas de trabajo
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },

  logo: {
    width: 110,
    height: 110,
  },

  title: {
    marginTop: 28,
    fontSize: 38,
    fontWeight: "700",
  },

  subtitle: {
    marginTop: 10,
    fontSize: 16,
  },
});
