import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import {
  BleConnectionStatus,
  DiscoveredBleDevice,
  scanForBleDevices,
  connectToBleDevice,
  subscribeBleStatus,
  disconnectFromBirdieMachine,
} from "../backend/services/bleService";

export default function BluetoothScreen() {
  const [status, setStatus] = useState<BleConnectionStatus>("disconnected");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<DiscoveredBleDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeBleStatus((s, err) => {
      setStatus(s);
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else if (err) {
        setErrorMessage(String(err));
      } else {
        setErrorMessage(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleScan = async () => {
    setIsScanning(true);
    try {
      const found = await scanForBleDevices();
      setDevices(found);

      if (found.length > 0 && !selectedDeviceId) {
        const birdie = found.find((d) => d.name === "BirdieMachine");
        setSelectedDeviceId((birdie ?? found[0]).id);
      }
    } catch (e) {
      setErrorMessage(
        e instanceof Error ? e.message : "Failed to scan for Bluetooth devices."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleConnect = async () => {
    if (!selectedDeviceId) {
      setErrorMessage("Please scan and select a Bluetooth device first.");
      return;
    }

    try {
      await connectToBleDevice(selectedDeviceId);
    } catch (e) {
      // status + error message are already updated via subscribeBleStatus
    }
  };

  const handleDisconnect = async () => {
    await disconnectFromBirdieMachine();
  };

  const handleGoToModes = () => {
    if (isConnected) {
      router.replace("/mode-select");
    }
  };

  const isConnecting = status === "connecting";
  const isConnected = status === "connected";

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>BirdieMachine Bluetooth</Text>

      <Text style={styles.statusLabel}>Status</Text>
      <Text style={styles.statusText}>
        {isConnected
          ? "Connected to BirdieMachine"
          : isConnecting
          ? "Connecting to BirdieMachine..."
          : "Not connected"}
      </Text>

      {isConnecting && (
        <ActivityIndicator
          size="large"
          color="#009999"
          style={{ marginTop: 8 }}
        />
      )}

      {errorMessage && !isConnecting && (
        <Text style={styles.errorText}>{errorMessage}</Text>
      )}

      <TouchableOpacity
        style={[styles.scanButton, isScanning && styles.buttonDisabled]}
        onPress={handleScan}
        disabled={isScanning}
      >
        <Text style={styles.buttonText}>
          {isScanning ? "Scanning..." : "Scan for Devices"}
        </Text>
      </TouchableOpacity>

      {devices.length > 0 && (
        <View style={styles.deviceListContainer}>
          <Text style={styles.deviceListTitle}>Available devices</Text>
          <ScrollView
            style={styles.deviceList}
            contentContainerStyle={styles.deviceListContent}
          >
            {devices.map((d) => {
              const selected = d.id === selectedDeviceId;
              return (
                <TouchableOpacity
                  key={d.id}
                  style={[
                    styles.deviceItem,
                    selected && styles.deviceItemSelected,
                  ]}
                  onPress={() => setSelectedDeviceId(d.id)}
                >
                  <Text style={styles.deviceName}>
                    {d.name ?? "Unnamed device"}
                  </Text>
                  <Text style={styles.deviceId}>{d.id}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {selectedDeviceId && (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[
              styles.button,
              styles.connectButton,
              isConnecting && styles.buttonDisabled,
            ]}
            onPress={handleConnect}
            disabled={isConnecting}
          >
            <Text style={styles.buttonText}>
              {isConnecting ? "Connecting..." : "Connect & Start"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.disconnectButton,
              !isConnected && styles.buttonDisabled,
            ]}
            onPress={handleDisconnect}
            disabled={!isConnected}
          >
            <Text style={styles.buttonText}>Disconnect</Text>
          </TouchableOpacity>
        </View>
      )}

      {isConnected && (
        <TouchableOpacity
          style={styles.goModesButton}
          onPress={handleGoToModes}
        >
          <Text style={styles.buttonText}>Go to Training Modes</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.helperText}>
        Tap "Connect & Start" to connect to your BirdieMachine and then choose your training mode.{"\n"}
        If connection fails, you can disconnect and try again.
      </Text>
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
  logo: {
    width: 90,
    height: 90,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#009999",
    marginBottom: 12,
    textAlign: "center",
  },
  statusLabel: {
    fontSize: 16,
    color: "#555",
  },
  statusText: {
    fontSize: 17,
    marginTop: 6,
    marginBottom: 4,
    color: "#333",
    textAlign: "center",
  },
  errorText: {
    marginTop: 10,
    color: "#B22222",
    fontSize: 14,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 18,
    gap: 14,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    minWidth: 130,
    alignItems: "center",
  },
  connectButton: {
    backgroundColor: "#006400",
  },
  disconnectButton: {
    backgroundColor: "#8B0000",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  goModesButton: {
    marginTop: 16,
    backgroundColor: "#0044aa",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    minWidth: 220,
    alignItems: "center",
  },
  helperText: {
    marginTop: 24,
    fontSize: 14,
    color: "#555",
    textAlign: "center",
  },
  scanButton: {
    marginTop: 16,
    backgroundColor: "#009999",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: 200,
    alignItems: "center",
  },
  deviceListContainer: {
    marginTop: 18,
    width: "100%",
  },
  deviceList: {
    maxHeight: 220,
  },
  deviceListContent: {
    paddingBottom: 4,
  },
  deviceListTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    textAlign: "left",
  },
  deviceItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 8,
  },
  deviceItemSelected: {
    borderColor: "#009999",
    backgroundColor: "#e6f8f8",
  },
  deviceName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222",
  },
  deviceId: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
});

