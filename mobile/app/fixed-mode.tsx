import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Image,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AppDropdown from "../components/AppDropdown";
import { Asset } from "expo-asset";
import { sendCommand } from "../backend/services/bleService";

/* ------------------ CONSTANTS ------------------ */

const NAVY = "#123B5D";
const COURT_GREEN = "#8CF24A";

const feedOptions = [5, 10, 15, 20, 30, 50];
const feedDropdownData = feedOptions.map((n) => ({
  label: `${n} feeds`,
  value: n,
}));

type ZoneIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/* ------------------ SCREEN ------------------ */

export default function FixedModeScreen() {
  const [feeds, setFeeds] = useState<number | null>(null);
  const [selectedZones, setSelectedZones] = useState<ZoneIndex[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const screenW = Dimensions.get("window").width;
  const courtW = Math.min(screenW * 0.9, 360);
  const courtH = courtW * 0.95;

  useEffect(() => {
    Asset.loadAsync(require("../assets/shuttle1.png"));
  }, []);

  /* Shuttle positions (same design, unchanged) */
  const shuttles = useMemo(
    () => [
      { left: 13, top: 13 },
      { left: 50, top: 13 },
      { left: 87, top: 13 },
      { left: 13, top: 50 },
      { left: 50, top: 50 },
      { left: 87, top: 50 },
      { left: 13, top: 88 },
      { left: 50, top: 88 },
      { left: 87, top: 88 },
    ],
    [],
  );

  /* ------------------ LOGIC ------------------ */

  const toggleZone = (index: ZoneIndex) => {
    if (isRunning) return;

    setSelectedZones((prev) => {
      if (prev.includes(index)) {
        return prev.filter((z) => z !== index);
      }
      if (prev.length >= 2) {
        Alert.alert("Limit reached", "You can select a maximum of 2 zones");
        return prev;
      }
      return [...prev, index];
    });
  };

  const handleStart = async () => {
    if (!feeds) {
      Alert.alert("Error", "Please select number of feeds");
      return;
    }

    if (selectedZones.length === 0) {
      Alert.alert("Error", "Please select at least one zone");
      return;
    }

    const command = `START:${feeds}:[${selectedZones.join(",")}]`;

    await sendCommand(command);

    setIsRunning(true);

    Alert.alert("Training Started");
  };

  const handleStop = async () => {
    await sendCommand("STOP");

    setIsRunning(false);

    Alert.alert("Training Stopped");
  };

  /* ------------------ UI ------------------ */

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text style={styles.title}>Fixed Mode</Text>
          <Image
            source={require("../assets/shuttle1.png")}
            style={{ width: 25, height: 30, marginVertical: 20 }}
          />
        </View>
        <Text style={styles.label}>Number of feeds</Text>
        <AppDropdown
          data={feedDropdownData}
          value={feeds}
          placeholder="Select number of feeds"
          onChange={(value) =>
            setFeeds(typeof value === "number" ? value : null)
          }
        />

        {/* COURT */}
        <View style={[styles.court, { width: courtW, height: courtH }]}>
          <View style={styles.outerBorder} />

          <View style={styles.innerLeftLine} />
          <View style={styles.innerRightLine} />
          <View style={styles.hTop} />
          <View style={[styles.hLine, { top: "62%" }]} />
          <View style={[styles.centerVLine, { top: "0%", height: "62%" }]} />

          {/* SHUTTLES */}
          {shuttles.map((s, i) => {
            const selected = selectedZones.includes(i as ZoneIndex);

            return (
              <Pressable
                key={i}
                onPress={() => toggleZone(i as ZoneIndex)}
                style={[
                  styles.shuttle,
                  {
                    left: `${s.left}%`,
                    top: `${s.top}%`,
                  },
                  selected && styles.shuttleSelected,
                  isRunning && styles.shuttleDisabled,
                ]}
              >
                {/* <MaterialCommunityIcons
                  name="badminton"
                  size={20}
                  color={selected ? "#FFFFFF" : "#1B6D78"}
                /> */}
                <Image
                  source={require("../assets/shuttle1.png")}
                  style={{ width: 20, height: 24 }}
                />
              </Pressable>
            );
          })}
        </View>

        {/* BUTTONS */}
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
    </SafeAreaView>
  );
}

/* ------------------ STYLES ------------------ */

const styles = StyleSheet.create({
  screen: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingBottom: 40,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#009999",
    marginVertical: 20,
  },

  label: {
    width: "90%",
    fontSize: 18,
    color: "#009999",
    marginBottom: 8,
  },

  court: {
    backgroundColor: COURT_GREEN,
    position: "relative",
    marginVertical: 25,
  },

  outerBorder: {
    position: "absolute",
    inset: 0,
    borderWidth: 5,
    borderColor: NAVY,
  },

  innerLeftLine: {
    position: "absolute",
    left: "6%",
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: NAVY,
  },

  innerRightLine: {
    position: "absolute",
    right: "6%",
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: NAVY,
  },

  hLine: {
    position: "absolute",
    left: "0%",
    right: "0%",
    height: 5,
    backgroundColor: NAVY,
  },

  hTop: {
    position: "absolute",
    top: "6%",
    left: "0%",
    right: "0%",
    height: 5,
    backgroundColor: NAVY,
  },

  centerVLine: {
    position: "absolute",
    left: "50%",
    width: 5,
    backgroundColor: NAVY,
    transform: [{ translateX: -3 }],
  },

  shuttle: {
    position: "absolute",
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ translateX: -17 }, { translateY: -17 }],
  },

  shuttleSelected: {
    backgroundColor: "#009999",
    borderWidth: 3,
    borderColor: "#FFD700",
  },

  shuttleDisabled: {
    opacity: 0.4,
  },

  btnRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 10,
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
