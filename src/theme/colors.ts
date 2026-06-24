/**
 * Sakina palette — pure black & white minimal luxury.
 * No navy, gold, green, red, or gradients. Monochrome only.
 */
export const colors = {
  /** Full-screen background */
  background: '#000000',
  /** Primary text */
  text: '#FFFFFF',
  /** Secondary / muted text */
  muted: '#8A8A8A',
  /** Hairline borders / dividers */
  border: '#1C1C1C',
  /** Barely-there raised surface (debug screen only) */
  card: '#0A0A0A',

  /** Primary button (Start/Pause) */
  primaryBg: '#FFFFFF',
  primaryText: '#000000',

  /** Secondary buttons (Reset, manual correction) */
  secondaryBg: 'transparent',
  secondaryText: '#FFFFFF',
  secondaryBorder: '#1C1C1C',

  // Legacy semantic aliases — kept monochrome so older references stay calm.
  accent: '#FFFFFF',
  success: '#FFFFFF',
  danger: '#8A8A8A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 22,
  pill: 999,
} as const;
