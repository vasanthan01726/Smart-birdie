import { BleManager, Device } from "react-native-ble-plx";
import { Buffer } from "buffer";

const manager = new BleManager();

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHAR_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

let device: Device | null = null;

export async function connectToBirdieMachine(): Promise<boolean> {
  return new Promise((resolve) => {
    manager.startDeviceScan(null, null, async (error, scannedDevice) => {
      if (scannedDevice?.name === "BirdieMachine") {
        manager.stopDeviceScan();

        device = await scannedDevice.connect();
        await device.discoverAllServicesAndCharacteristics();

        console.log("Connected to BirdieMachine");

        resolve(true);
      }
    });
  });
}

export async function sendCommand(command: string) {
  if (!device) return;

  const base64Command = Buffer.from(command).toString("base64");

  await device.writeCharacteristicWithResponseForService(
    SERVICE_UUID,
    CHAR_UUID,
    base64Command
  );
}