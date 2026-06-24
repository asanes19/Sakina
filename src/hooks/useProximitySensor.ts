import { useCallback, useEffect, useState } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { ProximitySensor } from '../native/ProximitySensor';
import { log } from '../lib/log';
import type { SensorStatus } from '../types';

const KEEP_AWAKE_TAG = 'sakina-counting';

async function keepAwakeOn(): Promise<void> {
  try {
    await activateKeepAwakeAsync(KEEP_AWAKE_TAG);
  } catch (e) {
    log('keep-awake on failed', e);
  }
}

async function keepAwakeOff(): Promise<void> {
  try {
    await deactivateKeepAwake(KEEP_AWAKE_TAG);
  } catch (e) {
    log('keep-awake off failed', e);
  }
}

export type ProximitySensorApi = {
  /** null while the first availability check is pending. */
  available: boolean | null;
  /** true => real sensor, false => mock. */
  isNative: boolean;
  isMonitoring: boolean;
  status: SensorStatus;
  /** Raw current value while monitoring; null when off. */
  covered: boolean | null;
  lastEventAt: number | null;
  start: () => void;
  stop: () => void;
  /** Mock-only helper used by the debug screen. */
  mockSetCovered: (covered: boolean) => void;
};

export function useProximitySensor(): ProximitySensorApi {
  const isNative = ProximitySensor.isNative;
  const [available, setAvailable] = useState<boolean | null>(null);
  const [isMonitoring, setMonitoring] = useState(false);
  const [covered, setCovered] = useState<boolean | null>(null);
  const [lastEventAt, setLastEventAt] = useState<number | null>(null);

  // One-time availability check.
  useEffect(() => {
    const ok = ProximitySensor.isAvailable();
    setAvailable(ok);
    log('proximity available:', ok, `(${isNative ? 'native' : 'mock'})`);
  }, [isNative]);

  // Subscribe to raw covered/uncovered events for the lifetime of the hook.
  useEffect(() => {
    const unsubscribe = ProximitySensor.subscribe((c) => {
      log('event:', c ? 'covered' : 'uncovered');
      setCovered(c);
      setLastEventAt(Date.now());
    });
    return unsubscribe;
  }, []);

  // Release the sensor + keep-awake when the hook unmounts.
  useEffect(() => {
    return () => {
      ProximitySensor.stop();
      void keepAwakeOff();
    };
  }, []);

  const start = useCallback(() => {
    const ok = ProximitySensor.start();
    if (!ok) {
      setAvailable(false);
      setMonitoring(false);
      log('start failed: proximity monitoring could not be enabled');
      return;
    }
    setMonitoring(true);
    const initial = ProximitySensor.getState();
    setCovered(initial);
    setLastEventAt(Date.now());
    void keepAwakeOn();
    log('monitoring started; initial covered =', initial);
  }, []);

  const stop = useCallback(() => {
    ProximitySensor.stop();
    setMonitoring(false);
    setCovered(null);
    void keepAwakeOff();
    log('monitoring stopped');
  }, []);

  const mockSetCovered = useCallback((c: boolean) => {
    ProximitySensor.mockSetCovered(c);
  }, []);

  const status: SensorStatus =
    available === false
      ? 'unavailable'
      : !isMonitoring
        ? 'off'
        : covered
          ? 'covered'
          : 'uncovered';

  return {
    available,
    isNative,
    isMonitoring,
    status,
    covered,
    lastEventAt,
    start,
    stop,
    mockSetCovered,
  };
}
