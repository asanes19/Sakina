import type { NativeModule } from 'expo-modules-core';

export type ProximityChangeEvent = {
  /** true => the proximity sensor is covered (head/face near). */
  covered: boolean;
};

export type ExpoProximityModuleEvents = {
  onProximityChange: (event: ProximityChangeEvent) => void;
};

export declare class ExpoProximityModuleType extends NativeModule<ExpoProximityModuleEvents> {
  /** Whether the device supports proximity monitoring (false on iPad/simulator). */
  isAvailable(): boolean;
  /** Enable monitoring. Returns false if the sensor could not be enabled. */
  startMonitoring(): boolean;
  /** Disable monitoring and remove observers. */
  stopMonitoring(): void;
  /** Current proximity state (true = covered). */
  getProximityState(): boolean;
}
