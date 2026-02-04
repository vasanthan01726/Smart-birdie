// app/fixed-mode.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppDropdown from "../components/AppDropdown";

const zones = [
  ["Left-Far", "Center-Far", "Right-Far"],
  ["Left-Medium", "Center-Medium", "Right-Medium"],
  ["Left-Near", "Center-Near", "Right-Near"],
];

const feedOptions = [5, 10, 15, 20, 30, 50];
const feedDropdownData = feedOptions.map((count) => ({
  label: `${count} feeds`,
  value: count,
}));

// Shuttle positions aligned with court grid intersections
const shuttlePositions = {
  "Left-Far": { top: "16.67%", left: "16.67%" } as const,
  "Center-Far": { top: "16.67%", left: "50%" } as const,
  "Right-Far": { top: "16.67%", left: "83.33%" } as const,

  "Left-Medium": { top: "50%", left: "16.67%" } as const,
  "Center-Medium": { top: "50%", left: "50%" } as const,
  "Right-Medium": { top: "50%", left: "83.33%" } as const,

  "Left-Near": { top: "83.33%", left: "16.67%" } as const,
  "Center-Near": { top: "83.33%", left: "50%" } as const,
  "Right-Near": { top: "83.33%", left: "83.33%" } as const,
} as const;

export default function FixedModeScreen() {
  const [feeds, setFeeds] = useState<number | null>(null);
  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const toggleZoneSelection = (zone: string) => {
    if (isRunning) return; // Prevent selection while running

    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone],
    );
  };

  const handleStart = () => {
    if (!feeds) {
      Alert.alert("Error", "Please select number of feeds");
      return;
    }
    if (selectedZones.length === 0) {
      Alert.alert("Error", "Please select at least one zone");
      return;
    }

    setIsRunning(true);
    // TODO: Send to backend/machine
    console.log("Training started:", {
      zones: selectedZones,
      feedsPerZone: feeds,
    });
    Alert.alert(
      "Training Started",
      `Feeding ${feeds} shuttles to ${selectedZones.length} zone(s)`,
    );
  };

  const handleStop = () => {
    setIsRunning(false);
    // TODO: Send stop command to backend/machine
    console.log("Training stopped");
    Alert.alert("Training Stopped", "Machine has been stopped");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Fixed Mode</Text>

      <Text style={styles.label}>Number of feeds</Text>
      <AppDropdown
        data={feedDropdownData}
        value={feeds}
        placeholder="Select number of feeds"
        onChange={(value: string | number) =>
          setFeeds(typeof value === "number" ? value : null)
        }
      />

      <View style={styles.courtContainer}>
        {zones.map((row, rowIndex) => (
          <View key={row.join("-")} style={styles.row}>
            {row.map((zoneKey, colIndex) => (
              <View
                key={zoneKey}
                style={[
                  styles.zone,
                  colIndex === 2 && styles.noRightBorder,
                  rowIndex === 2 && styles.noBottomBorder,
                ]}
              />
            ))}
          </View>
        ))}

        {/* Shuttle Buttons Overlay */}
        {zones.flat().map((zone) => {
          const isSelected = selectedZones.includes(zone);
          const position =
            shuttlePositions[zone as keyof typeof shuttlePositions];

          return (
            <TouchableOpacity
              key={zone}
              style={[
                styles.shuttleButton,
                {
                  top: position.top,
                  left: position.left,
                },
                isSelected && styles.shuttleButtonSelected,
                isRunning && styles.shuttleButtonDisabled,
              ]}
              onPress={() => toggleZoneSelection(zone)}
              activeOpacity={0.7}
              disabled={isRunning}
            >
              <View
                style={[
                  styles.shuttleIconContainer,
                  isSelected && styles.shuttleIconContainerSelected,
                ]}
              >
                <Image
                  source={require("../assets/shuttle.png")}
                  style={{ width: 24, height: 24 }}
                />
              </View>
              {isSelected && <View style={styles.selectionGlow} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected Zones Display */}
      {selectedZones.length > 0 && (
        <View style={styles.selectedZonesContainer}>
          <Text style={styles.selectedZonesLabel}>
            Selected Zones: {selectedZones.length}
          </Text>
          <View style={styles.selectedZonesList}>
            {selectedZones.map((zone) => (
              <View key={zone} style={styles.zoneChip}>
                <Text style={styles.zoneChipText}>{zone}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            styles.startButton,
            isRunning && styles.buttonDisabled,
          ]}
          onPress={handleStart}
          disabled={isRunning}
        >
          <Ionicons name="play" size={24} color="#FFFFFF" />
          <Text style={styles.buttonText}>START</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            styles.stopButton,
            !isRunning && styles.buttonDisabled,
          ]}
          onPress={handleStop}
          disabled={!isRunning}
        >
          <Ionicons name="stop" size={24} color="#FFFFFF" />
          <Text style={styles.buttonText}>STOP</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 50,
    paddingTop: 20,
    color: "#009999",
  },
  label: {
    fontSize: 18,
    marginTop: 30,
    marginBottom: 15,
    color: "#009999",
    fontWeight: "600",
  },
  courtContainer: {
    width: "100%",
    aspectRatio: 1.2,
    backgroundColor: "#8AF255",
    borderWidth: 5,
    borderColor: "#0B3C5D",
    borderRadius: 6,
    overflow: "hidden",
    marginTop: 30,
    position: "relative",
  },
  row: {
    flex: 1,
    flexDirection: "row",
    borderBottomWidth: 3,
    borderColor: "#0B3C5D",
  },
  zone: {
    flex: 1,
    borderRightWidth: 3,
    borderColor: "#0B3C5D",
  },
  noRightBorder: {
    borderRightWidth: 0,
  },
  noBottomBorder: {
    borderBottomWidth: 0,
  },
  shuttleButton: {
    position: "absolute",
    transform: [{ translateX: -25 }, { translateY: -25 }],
    zIndex: 10,
  },
  shuttleButtonDisabled: {
    opacity: 0.5,
  },
  shuttleIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#0B3C5D",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  shuttleIconContainerSelected: {
    backgroundColor: "#009999",
    borderColor: "#FFD700",
    borderWidth: 4,
  },
  shuttleButtonSelected: {
    zIndex: 20,
  },
  selectionGlow: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFD700",
    opacity: 0.3,
    top: -10,
    left: -10,
    zIndex: -1,
  },
  selectedZonesContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#F0F9F9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#009999",
  },
  selectedZonesLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0B3C5D",
    marginBottom: 10,
  },
  selectedZonesList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  zoneChip: {
    backgroundColor: "#009999",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  zoneChipText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
    gap: 15,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 7,
  },
  startButton: {
    backgroundColor: "#00CC00",
  },
  stopButton: {
    backgroundColor: "#FF3333",
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  resetButtonText: {
    color: "#009999",
    fontSize: 16,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
