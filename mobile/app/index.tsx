// app/index.tsx - BEST VERSION with Asset Preloading
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Animated, Image } from "react-native";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Asset } from "expo-asset";
import { connectToBirdieMachine } from "../backend/services/bleService";

// Keep splash screen visible while we load assets
SplashScreen.preventAutoHideAsync();

export default function LandingScreen() {
  const bounceAnim = React.useRef(new Animated.Value(0)).current;
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await Asset.fromModule(require("../assets/logo.png")).downloadAsync();
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  useEffect(() => {
    if (appIsReady) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: -20,
            duration: 650,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 650,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [appIsReady, bounceAnim]);

  // Redirect after delay
  useEffect(() => {
    if (appIsReady) {
      const timer = setTimeout(() => {
        router.replace("/mode-select");
      }, 6400);
      return () => clearTimeout(timer);
    }
  }, [appIsReady]);

  useEffect(() => {
    connectToBirdieMachine();
  }, []);

  if (!appIsReady) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ translateY: bounceAnim }] }}>
        <Image
          source={require("../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      <Text style={styles.title}>Smart Birdie</Text>
      <Text style={styles.subtitle}>Preparing your training session</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#009999",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: "#32CD32",
    textAlign: "center",
  },
});
