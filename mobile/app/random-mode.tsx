import Ionicons from "@expo/vector-icons/build/Ionicons";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Image,
} from "react-native";
import AppDropdown from "../components/AppDropdown";

export default function RandomScreen() {
  const [feeds, setFeeds] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const feedOptions = [5, 10, 15, 20, 30, 50];
  const feedDropdownData = feedOptions.map((n) => ({
    label: `${n} feeds`,
    value: n,
  }));

  const handleStart = () => {
    if (!feeds) {
      Alert.alert("Error", "Please select number of feeds");
      return;
    }
    setIsRunning(true);
    Alert.alert("Training Started", "Shuttle feeding started");
  };

  const handleStop = () => {
    setIsRunning(false);

    console.log("STOP");
    Alert.alert("Training Stopped", "Machine stopped");
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginTop: 50,
          }}
        >
          <Text style={styles.title}>Random Mode</Text>
          <Image
            source={require("../assets/shuttle1.png")}
            style={{ width: 25, height: 30, marginVertical: 20 }}
          />
        </View>
        <View
          style={{
            alignItems: "center",
            backgroundColor: "#00000011",
            padding: 20,
            borderRadius: 16,
          }}
        >
          <Ionicons
            style={styles.icon}
            name="shuffle"
            size={30}
            color="black"
          />
          <Text style={styles.label}>
            The shuttle feeder will fire shuttles to
            <Text style={styles.highlight}> unpredictable locations</Text> on
            the court to improve your reaction speed and footwork.
          </Text>
        </View>
        <Text style={styles.labelFeeds}>Number of feeds</Text>
        <AppDropdown
          data={feedDropdownData}
          value={feeds}
          placeholder="Select number of feeds"
          onChange={(value) =>
            setFeeds(typeof value === "number" ? value : null)
          }
        />
        <View style={styles.btnRow}>
          <Pressable
            style={[styles.btn, styles.start, isRunning && styles.disabled]}
            onPress={handleStart}
            disabled={isRunning}
          >
            <Ionicons name="play" size={22} color="#fff" />
            <Text style={styles.btnText}>START</Text>
          </Pressable>

          <Pressable
            style={[styles.btn, styles.stop, !isRunning && styles.disabled]}
            onPress={handleStop}
            disabled={!isRunning}
          >
            <Ionicons name="stop" size={22} color="#fff" />
            <Text style={styles.btnText}>STOP</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    padding: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#009999",
    textAlign: "center",
  },
  label: {
    fontSize: 18,
    color: "#000000",
    marginBottom: 8,
    textAlign: "center",
  },
  highlight: {
    fontWeight: "800",
    color: "#009999",
  },
  icon: {
    borderColor: "#009999",
    backgroundColor: "#d1f4f7",
    borderWidth: 2,
    borderRadius: 50,
    padding: 15,
    marginBottom: 30,
  },
  labelFeeds: {
    marginTop: 30,
    width: "90%",
    fontSize: 18,
    fontWeight: "bold",
    color: "#009999",
    marginBottom: 20,
  },
  btnRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 130,
  },

  btn: {
    width: 150,
    height: 60,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    flexDirection: "row",
    gap: 8,
  },

  start: {
    backgroundColor: "#26E100",
    borderColor: "#0B7A00",
  },

  stop: {
    backgroundColor: "#E50000",
    borderColor: "#7A0000",
  },

  disabled: {
    opacity: 0.4,
  },

  btnText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },
});
