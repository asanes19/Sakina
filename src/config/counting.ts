/**
 * Counting tunables. Edit these to change detection behaviour.
 */

/** A cover must stay active at least this long before it counts as one sujood. */
export const minimumCoveredDurationMs = 500;

/** After a sujood is counted, ignore new covers for this long (anti double-count). */
export const cooldownMs = 1000;

/** Every N sujood completes one rak3a. */
export const SUJOOD_PER_RAKAA = 2;
