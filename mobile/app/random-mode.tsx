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
  TouchableOpacity,
} from "react-native";
import AppDropdown from "../components/AppDropdown";
import {
  BleConnectionStatus,
  connectToBirdieMachine,
  sendCommand,
  subscribeBleStatus,
} from "../backend/services/bleService";

export default function RandomScreen() {
  const [feeds, setFeeds] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [bleStatus, setBleStatus] = useState<BleConnectionStatus>("disconnected");
  const [toast, setToast] = useState<{
    type: "info" | "error" | "success";
    title: string;
    message?: string;
  } | null>(null);

  const showToast = (
    type: "info" | "error" | "success",
    title: string,
    message?: string,
  ) => {
    setToast({ type, title, message });
    setTimeout(() => {
      setToast((current) => (current?.title === title ? null : current));
    }, 3000);
  };

  React.useEffect(() => {
    return subscribeBleStatus((status) => setBleStatus(status));
  }, []);

  const feedOptions = [5, 10, 15, 20, 30, 50];
  const feedDropdownData = feedOptions.map((n) => ({
    label: `${n} feeds`,
    value: n,
  }));



  const handleStart = async () => {
    if (!feeds) {
      showToast("error", "Missing selection", "Please select number of feeds.");
      return;
    }

    try {
      if (bleStatus !== "connected") {
        await connectToBirdieMachine();
      }
      // Adjust the format here if your firmware expects a different string.
      await sendCommand(`RANDOM:${feeds}`);

      setIsRunning(true);
      showToast("success", "Training started", "Your fixed mode session is running.");
    } catch (e) {
      showToast(
        "error",
        "Bluetooth error",
        e instanceof Error ? e.message : String(e),
      );    }
  };

  const handleStop = async () => {
    try {
      await sendCommand("STOP");
      setIsRunning(false);
      showToast("success", "Training stopped");
    } catch (e) {
      showToast(
        "error",
        "Bluetooth error",
        e instanceof Error ? e.message : String(e),
      );    }
  };

  return (
    <View style={styles.container}>
      <ScrollView>
      {toast && (
          <View
            style={[
              styles.toast,
              toast.type === "error" && styles.toastError,
              toast.type === "success" && styles.toastSuccess,
              toast.type === "info" && styles.toastInfo,
            ]}
          >
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              <Ionicons
                name={
                  toast.type === "error"
                    ? "alert-circle"
                    : toast.type === "success"
                    ? "checkmark-circle"
                    : "information-circle"
                }
                size={22}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.toastTitle}>{toast.title}</Text>
                {toast.message && (
                  <Text style={styles.toastMessage}>{toast.message}</Text>
                )}
              </View>
            </View>
            <TouchableOpacity onPress={() => setToast(null)}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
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
        <Text style={styles.bleStatus}>
          {bleStatus === "connected"
            ? "Connected"
            : bleStatus === "connecting"
              ? "Connecting..."
              : "Disconnected"}
        </Text>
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
  bleStatus: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    marginTop: -6,
    marginBottom: 12,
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
  toast: {
    width: "90%",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#333",
  },
  toastError: {
    backgroundColor: "#C62828",
  },
  toastSuccess: {
    backgroundColor: "#2E7D32",
  },
  toastInfo: {
    backgroundColor: "#1565C0",
  },
  toastTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  toastMessage: {
    color: "#f5f5f5",
    fontSize: 13,
    marginTop: 2,
  },
});
