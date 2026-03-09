import { BleManager, Device, State } from "react-native-ble-plx";
import { Buffer } from "buffer";

const manager = new BleManager();

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHAR_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

let device: Device | null = null;

function logDeviceConnection(connectedDevice: Device) {
  console.log("✅ Connected to BirdieMachine", {
    id: connectedDevice.id,
    name: connectedDevice.name,
    localName: connectedDevice.localName,
    rssi: connectedDevice.rssi,
    mtu: connectedDevice.mtu,
    manufacturerData: connectedDevice.manufacturerData,
    serviceUUIDs: connectedDevice.serviceUUIDs,
  });
}

export async function connectToBirdieMachine(): Promise<boolean> {
  return new Promise((resolve, reject) => {
    (async () => {
      if (device) {
        try {
          const isConnected = await device.isConnected();
          if (isConnected) {
            logDeviceConnection(device);
            resolve(true);
            return;
          }
        } catch (checkError) {
          console.warn("⚠️ Error checking existing BLE connection", checkError);
        }
      }

      const subscription = manager.onStateChange((state: State) => {
        console.log("🔵 BLE state changed:", state);

        if (state === State.PoweredOn) {
          subscription.remove();

          manager.startDeviceScan(null, null, async (error, scannedDevice) => {
            if (error) {
              console.error("❌ BLE scan error", error);
              manager.stopDeviceScan();
              reject(error);
              return;
            }

            if (scannedDevice?.name === "BirdieMachine") {
              manager.stopDeviceScan();

              try {
                device = await scannedDevice.connect();
                await device.discoverAllServicesAndCharacteristics();

                logDeviceConnection(device);

                resolve(true);
              } catch (connectError) {
                console.error(
                  "❌ Failed to connect to BirdieMachine",
                  connectError
                );
                reject(connectError);
              }
            }
          });
        }
      }, true);
    })();
  });
}

export async function disconnectFromBirdieMachine() {
  if (!device) return;

  try {
    await device.cancelConnection();
    console.log("ℹ️ Disconnected from BirdieMachine");
  } catch (error) {
    console.warn("⚠️ Error disconnecting from BirdieMachine", error);
  } finally {
    device = null;
  }
}

export async function sendCommand(command: string) {
  try {
    if (!device || !(await device.isConnected())) {
      console.log(
        "ℹ️ Device not connected, attempting to (re)connect before sending command"
      );

      const connected = await connectToBirdieMachine();
      if (!connected || !device) {
        console.warn(
          "⚠️ Unable to connect to BirdieMachine, command not sent:",
          command
        );
        return;
      }
    }

    const base64Command = Buffer.from(command).toString("base64");

    await device.writeCharacteristicWithResponseForService(
      SERVICE_UUID,
      CHAR_UUID,
      base64Command
    );
  } catch (error) {
    console.error("❌ Failed to send BLE command", command, error);
  }
}