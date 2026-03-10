import { Buffer } from "buffer";
import { BleManager, Device } from "react-native-ble-plx";
import { PermissionsAndroid, Platform } from "react-native";

const manager = new BleManager();

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHAR_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

let device: Device | null = null;

export type BleConnectionStatus = "disconnected" | "connecting" | "connected";
export type DiscoveredBleDevice = {
  id: string;
  name: string | null;
};

let connectionStatus: BleConnectionStatus = "disconnected";
let lastConnectionError: unknown = null;
const statusListeners = new Set<
  (status: BleConnectionStatus, error: unknown | null) => void
>();

function setStatus(status: BleConnectionStatus, error: unknown | null = null) {
  connectionStatus = status;
  lastConnectionError = error;
  for (const listener of statusListeners) listener(status, error);
}

export function getBleStatus() {
  return { status: connectionStatus, error: lastConnectionError };
}

export function subscribeBleStatus(
  listener: (status: BleConnectionStatus, error: unknown | null) => void
) {
  statusListeners.add(listener);
  listener(connectionStatus, lastConnectionError);
  return () => {
    statusListeners.delete(listener);
  };
}

async function ensureBlePermissionsAndroid() {
  if (Platform.OS !== "android") return;

  const permissionsToRequest = [
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  ].filter(Boolean);

  const results = await PermissionsAndroid.requestMultiple(
    permissionsToRequest as Parameters<typeof PermissionsAndroid.requestMultiple>[0]
  );

  for (const perm of permissionsToRequest) {
    const status = (results as Record<string, string>)[perm];
    if (status !== PermissionsAndroid.RESULTS.GRANTED) {
      throw new Error(
        `Bluetooth permission not granted (${perm}). Please allow Bluetooth permissions in Settings and try again.`
      );
    }
  }
}

export async function connectToBirdieMachine(
  timeoutMs: number = 15000
): Promise<boolean> {
  setStatus("connecting", null);

  try {
    await ensureBlePermissionsAndroid();
  } catch (e) {
    setStatus("disconnected", e);
    throw e;
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Timed out while scanning for BirdieMachine")), timeoutMs);
  });

  const scanPromise = new Promise<boolean>((resolve, reject) => {
    let settled = false;

    const settle = (result: { resolve?: boolean; reject?: unknown }) => {
      if (settled) return;
      settled = true;
      manager.stopDeviceScan().catch(() => {});
      if ("resolve" in result) resolve(result.resolve!);
      else reject(result.reject);
    };

    manager
      .startDeviceScan(null, null, async (error, scannedDevice) => {
        if (error) {
          settle({ reject: error });
          return;
        }

        if (scannedDevice?.name === "BirdieMachine") {
          try {
            device = await scannedDevice.connect();
            await device.discoverAllServicesAndCharacteristics();
            console.log("Connected to BirdieMachine");
            settle({ resolve: true });
          } catch (e) {
            settle({ reject: e });
          }
        }
      })
      .catch((e) => settle({ reject: e }));
  });

  try {
    const result = await Promise.race([scanPromise, timeoutPromise]).finally(() => {
      manager.stopDeviceScan().catch(() => {});
    });
    setStatus("connected", null);
    return result;
  } catch (e) {
    setStatus("disconnected", e);
    throw e;
  }
}

export async function scanForBleDevices(
  timeoutMs: number = 5000
): Promise<DiscoveredBleDevice[]> {
  await ensureBlePermissionsAndroid();

  const seen = new Map<string, DiscoveredBleDevice>();

  return new Promise<DiscoveredBleDevice[]>((resolve, reject) => {
    let finished = false;

    const finish = (result: { devices?: DiscoveredBleDevice[]; error?: unknown }) => {
      if (finished) return;
      finished = true;
      manager.stopDeviceScan().catch(() => {});
      if (result.error) {
        reject(result.error);
      } else {
        resolve(result.devices ?? []);
      }
    };

    const timeoutId = setTimeout(() => {
      finish({ devices: Array.from(seen.values()) });
    }, timeoutMs);

    manager
      .startDeviceScan(null, null, (error, scannedDevice) => {
        if (error) {
          clearTimeout(timeoutId);
          finish({ error });
          return;
        }

        if (!scannedDevice) return;

        const info: DiscoveredBleDevice = {
          id: scannedDevice.id,
          name: scannedDevice.name ?? null,
        };
        seen.set(info.id, info);
      })
      .catch((e) => {
        clearTimeout(timeoutId);
        finish({ error: e });
      });
  });
}

export async function connectToBleDevice(deviceId: string): Promise<boolean> {
  setStatus("connecting", null);

  try {
    await ensureBlePermissionsAndroid();
  } catch (e) {
    setStatus("disconnected", e);
    throw e;
  }

  try {
    const connectedDevice = await manager.connectToDevice(deviceId);
    device = await connectedDevice.discoverAllServicesAndCharacteristics();
    setStatus("connected", null);
    return true;
  } catch (e) {
    setStatus("disconnected", e);
    throw e;
  }
}

export async function sendCommand(command: string) {
  if (!device) {
    const err = new Error("Not connected to BirdieMachine. Please connect and try again.");
    setStatus("disconnected", err);
    throw err;
  }

  const base64Command = Buffer.from(command).toString("base64");

  await device.writeCharacteristicWithResponseForService(
    SERVICE_UUID,
    CHAR_UUID,
    base64Command
  );
}

export async function disconnectFromBirdieMachine() {
  try {
    if (device) {
      try {
        await device.cancelConnection();
      } catch {
        // ignore disconnect errors
      }
    }
  } finally {
    device = null;
    setStatus("disconnected", null);
    try {
      await manager.stopDeviceScan();
    } catch {
      // ignore scan stop errors
    }
  }
}