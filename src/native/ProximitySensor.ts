import { Platform } from 'react-native';
import { log } from '../lib/log';

export type ProximityListener = (covered: boolean) => void;

/** Shape of the native Expo module (see modules/expo-proximity). */
type NativeProximity = {
  isAvailable: () => boolean;
  startMonitoring: () => boolean;
  stopMonitoring: () => void;
  getProximityState: () => boolean;
  addListener: (
    event: 'onProximityChange',
    cb: (e: { covered: boolean }) => void,
  ) => { remove: () => void };
};

export interface ProximityBackend {
  /** true => real iOS sensor; false => in-memory mock (web / no native build). */
  readonly isNative: boolean;
  isAvailable(): boolean;
  start(): boolean;
  stop(): void;
  getState(): boolean;
  subscribe(listener: ProximityListener): () => void;
  /** Mock-only: drive the sensor manually from the debug screen. No-op on native. */
  mockSetCovered(covered: boolean): void;
}

/**
 * Try to load the local native module. It throws if the app is running without
 * the native build (Expo Go, web, or before the first EAS dev build) — in that
 * case we transparently fall back to the mock so the whole UI stays testable.
 */
function loadNative(): NativeProximity | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('../../modules/expo-proximity');
    return mod.ExpoProximityModule as NativeProximity;
  } catch (e) {
    log('native proximity module not present, using mock:', String(e));
    return null;
  }
}

function createNativeBackend(n: NativeProximity): ProximityBackend {
  const listeners = new Set<ProximityListener>();
  let sub: { remove: () => void } | null = null;

  return {
    isNative: true,
    isAvailable() {
      try {
        return n.isAvailable();
      } catch (e) {
        log('native isAvailable error', e);
        return false;
      }
    },
    start() {
      try {
        if (!sub) {
          sub = n.addListener('onProximityChange', (ev) => {
            listeners.forEach((l) => l(!!ev.covered));
          });
        }
        return n.startMonitoring();
      } catch (e) {
        log('native start error', e);
        return false;
      }
    },
    stop() {
      try {
        n.stopMonitoring();
      } catch (e) {
        log('native stop error', e);
      }
      if (sub) {
        sub.remove();
        sub = null;
      }
    },
    getState() {
      try {
        return n.getProximityState();
      } catch {
        return false;
      }
    },
    subscribe(l) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    mockSetCovered() {
      /* no-op on native */
    },
  };
}

function createMockBackend(): ProximityBackend {
  const listeners = new Set<ProximityListener>();
  let covered = false;
  let monitoring = false;

  return {
    isNative: false,
    isAvailable() {
      return true; // mock is always "available" so the UI is testable
    },
    start() {
      monitoring = true;
      return true;
    },
    stop() {
      monitoring = false;
    },
    getState() {
      return covered;
    },
    subscribe(l) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    mockSetCovered(c) {
      covered = c;
      if (monitoring) listeners.forEach((l) => l(c));
    },
  };
}

const nativeModule = loadNative();

/** App-wide singleton proximity backend. */
export const ProximitySensor: ProximityBackend = nativeModule
  ? createNativeBackend(nativeModule)
  : createMockBackend();

log('ProximitySensor backend:', ProximitySensor.isNative ? 'native' : 'mock');
