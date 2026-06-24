/**
 * Tiny namespaced debug logger. Flip DEBUG to silence everything.
 */
const DEBUG = true;
const TAG = '[Sakina]';

export function log(...args: unknown[]): void {
  if (!DEBUG) return;
  // eslint-disable-next-line no-console
  console.log(TAG, ...args);
}
