import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cooldownMs,
  minimumCoveredDurationMs,
  SUJOOD_PER_RAKAA,
} from '../config/counting';
import { hapticManual, hapticRakaa, hapticSujood } from '../haptics/haptics';
import { log } from '../lib/log';
import type { CountDecision } from '../types';

// NOTE: Counts are intentionally NOT persisted. The app always opens at 0/0 and
// nothing is read from or written to storage. (AsyncStorage may be reintroduced
// later for settings only — not for counts.)

type Counts = { rakaa: number; sujood: number };

export type SujoodCounterApi = {
  rakaa: number;
  sujood: number;
  sujoodPerRakaa: number;
  /** Last counting decision — shown on the debug screen. */
  decision: CountDecision;
  incSujood: () => void;
  decSujood: () => void;
  resetCounter: () => void;
};

type Args = {
  /** Raw covered value from the proximity sensor (null when off). */
  covered: boolean | null;
  /** Whether the sensor is actively monitoring. */
  monitoring: boolean;
};

export function useSujoodCounter({ covered, monitoring }: Args): SujoodCounterApi {
  // Always starts at 0/0 — no restore from storage.
  const [counts, setCounts] = useState<Counts>({ rakaa: 0, sujood: 0 });
  const [decision, setDecision] = useState<CountDecision>({
    at: null,
    covered: null,
    outcome: null,
    reason: null,
  });

  // Refs are the source of truth for the timing logic (no stale closures).
  const rakaaRef = useRef(0);
  const sujoodRef = useRef(0);
  const coverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countedThisCoverRef = useRef(false);
  const lastCountAtRef = useRef(0);

  // Update in-memory refs + state. No persistence.
  const commit = useCallback((next: Counts) => {
    rakaaRef.current = next.rakaa;
    sujoodRef.current = next.sujood;
    setCounts(next);
  }, []);

  // A sensor-counted sujood: applies the every-2 rollover + haptics.
  const registerSujood = useCallback(() => {
    let sujood = sujoodRef.current + 1;
    let rakaa = rakaaRef.current;
    let completedRakaa = false;
    if (sujood >= SUJOOD_PER_RAKAA) {
      sujood = 0;
      rakaa += 1;
      completedRakaa = true;
    }
    commit({ rakaa, sujood });
    if (completedRakaa) {
      log('rak3a completed ->', rakaa);
      void hapticRakaa();
    } else {
      log('sujood counted ->', sujood, '/', SUJOOD_PER_RAKAA);
      void hapticSujood();
    }
  }, [commit]);

  // Core detection: react to the raw covered value with timing rules.
  useEffect(() => {
    if (!monitoring) {
      if (coverTimerRef.current) {
        clearTimeout(coverTimerRef.current);
        coverTimerRef.current = null;
      }
      countedThisCoverRef.current = false;
      return;
    }

    if (covered === true) {
      const now = Date.now();
      // Already counted during this continuous cover — wait for uncover.
      if (countedThisCoverRef.current) return;

      const since = now - lastCountAtRef.current;
      if (lastCountAtRef.current !== 0 && since < cooldownMs) {
        log('ignored: cooldown', since, 'ms <', cooldownMs, 'ms');
        setDecision({
          at: now,
          covered: true,
          outcome: 'ignored',
          reason: `cooldown (${since}ms < ${cooldownMs}ms)`,
        });
        return;
      }

      // Require the cover to be held for the minimum duration before counting.
      if (coverTimerRef.current) clearTimeout(coverTimerRef.current);
      setDecision({
        at: now,
        covered: true,
        outcome: 'pending',
        reason: `holding ${minimumCoveredDurationMs}ms…`,
      });
      coverTimerRef.current = setTimeout(() => {
        coverTimerRef.current = null;
        countedThisCoverRef.current = true;
        lastCountAtRef.current = Date.now();
        registerSujood();
        setDecision({
          at: Date.now(),
          covered: true,
          outcome: 'counted',
          reason: 'sujood counted',
        });
      }, minimumCoveredDurationMs);
    } else if (covered === false) {
      // Released: cancel a pending count and re-arm for the next cover.
      if (coverTimerRef.current) {
        clearTimeout(coverTimerRef.current);
        coverTimerRef.current = null;
        if (!countedThisCoverRef.current) {
          log('ignored: released before', minimumCoveredDurationMs, 'ms');
          setDecision({
            at: Date.now(),
            covered: false,
            outcome: 'ignored',
            reason: `released before ${minimumCoveredDurationMs}ms`,
          });
        }
      }
      countedThisCoverRef.current = false;
    }
  }, [covered, monitoring, registerSujood]);

  // --- Manual correction (sujood only, secondary) ---
  // + Sujood behaves exactly like an automatic count: at 2/2 it rolls into a
  // rak3a and fires the same haptic as automatic detection.
  const incSujood = useCallback(() => {
    registerSujood();
  }, [registerSujood]);

  const decSujood = useCallback(() => {
    let sujood = sujoodRef.current;
    let rakaa = rakaaRef.current;
    if (sujood > 0) {
      sujood -= 1;
    } else if (rakaa > 0) {
      // Borrow from the previous rak3a — safe inverse of +Sujood, never negative.
      rakaa -= 1;
      sujood = SUJOOD_PER_RAKAA - 1;
    }
    // Already at 0/0 -> stays 0/0 (no negative sujood, no negative rak3a).
    commit({ rakaa, sujood });
    void hapticManual();
  }, [commit]);

  const resetCounter = useCallback(() => {
    if (coverTimerRef.current) {
      clearTimeout(coverTimerRef.current);
      coverTimerRef.current = null;
    }
    countedThisCoverRef.current = false;
    lastCountAtRef.current = 0;
    // Reset only the current in-memory state to 0/0. Nothing is persisted.
    commit({ rakaa: 0, sujood: 0 });
    setDecision({ at: Date.now(), covered: null, outcome: null, reason: 'reset' });
    log('counts reset');
  }, [commit]);

  return {
    rakaa: counts.rakaa,
    sujood: counts.sujood,
    sujoodPerRakaa: SUJOOD_PER_RAKAA,
    decision,
    incSujood,
    decSujood,
    resetCounter,
  };
}
