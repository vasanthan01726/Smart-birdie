// app/mode-select.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";

export default function ModeSelectScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Training Mode</Text>

      <TouchableOpacity
        style={styles.modeButton}
        onPress={() => router.push("/fixed-mode")}
      >
        <Text style={styles.buttonText}>Fixed Mode</Text>
        <Text style={styles.modeDescription}>
          Choose specific positions and number of shots
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.modeButton}
        onPress={() => router.push("/random-mode")}
      >
        <Text style={styles.buttonText}>Random Mode</Text>
        <Text style={styles.modeDescription}>
          Random positions for the selected number of shots
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 60,
    color: "#009999",
    textAlign: "center",
  },
  modeButton: {
    backgroundColor: "#f0f4ff",
    borderWidth: 2,
    borderColor: "#32CD32",
    borderRadius: 16,
    padding: 24,
    marginVertical: 16,
    width: "85%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#009999",
    marginBottom: 8,
  },
  modeDescription: {
    fontSize: 16,
    color: "#009999",
    textAlign: "center",
  },
});

