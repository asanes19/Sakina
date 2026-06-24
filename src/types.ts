/** Shared app types. */

export type SensorStatus = 'off' | 'uncovered' | 'covered' | 'unavailable';

export type CountOutcome = 'counted' | 'ignored' | 'pending' | null;

/** Last counting decision — surfaced on the debug screen. */
export type CountDecision = {
  /** Epoch ms of the decision, or null if none yet. */
  at: number | null;
  /** The raw covered value the decision was based on. */
  covered: boolean | null;
  outcome: CountOutcome;
  /** Human-readable explanation (e.g. "cooldown", "released before 500ms"). */
  reason: string | null;
};
